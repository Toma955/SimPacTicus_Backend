const { getDb } = require('../db/init');
const { generateContractAccessSessionPublicId } = require('../utils/publicId');
const {
  CHECK_STATUS,
  SESSION_STATUS,
  PAYMENT_STATUS,
  SESSION_TTL_HOURS,
  CONTRACT_ACCESS_FEE_EUR,
} = require('../constants/contractAccess');

function parseJson(raw, fallback = {}) {
  try {
    return JSON.parse(raw || JSON.stringify(fallback));
  } catch {
    return fallback;
  }
}

function sessionExpiresAt(fromDate = new Date()) {
  const expires = new Date(fromDate);
  expires.setHours(expires.getHours() + SESSION_TTL_HOURS);
  return expires.toISOString();
}

function mapSession(row, objectPublicId = null) {
  if (!row) return null;

  const ownershipChecks = parseJson(row.ownership_checks_json, []);
  const conditionSnapshot = parseJson(row.condition_snapshot_json, null);
  const attestation = parseJson(row.attestation_json, null);
  const allPassed = ownershipChecks.length > 0
    && ownershipChecks.every((c) => c.status === CHECK_STATUS.PASSED);

  let status = row.status;
  if (status !== SESSION_STATUS.USED && status !== SESSION_STATUS.EXPIRED) {
    if (row.expires_at && new Date(row.expires_at) < new Date()) {
      status = SESSION_STATUS.EXPIRED;
    } else if (row.payment_status === PAYMENT_STATUS.COMPLETED && allPassed && row.attestation_completed_at) {
      status = SESSION_STATUS.READY;
    } else if (allPassed && row.attestation_completed_at && row.payment_status === PAYMENT_STATUS.PENDING) {
      status = SESSION_STATUS.PAYMENT_PENDING;
    } else if (row.attestation_completed_at && !allPassed) {
      status = SESSION_STATUS.OWNERSHIP_PENDING;
    } else if (row.condition_completed_at && !row.attestation_completed_at) {
      status = SESSION_STATUS.ATTESTATION_PENDING;
    } else if (!row.condition_completed_at) {
      status = SESSION_STATUS.CONDITION_PENDING;
    }
  }

  const isReady =
    status === SESSION_STATUS.READY
    && !row.used_at
    && row.condition_completed_at
    && row.attestation_completed_at
    && row.payment_status === PAYMENT_STATUS.COMPLETED
    && allPassed;

  return {
    id: row.public_id,
    objectPublicId: objectPublicId || row.object_public_id,
    objectName: row.object_name,
    objectAddress: row.object_address,
    status,
    conditionSnapshot,
    conditionCompletedAt: row.condition_completed_at,
    attestation,
    attestationCompletedAt: row.attestation_completed_at,
    ownershipChecks,
    ownershipApprovedAt: row.ownership_approved_at,
    authorizationType: row.authorization_type,
    paymentStatus: row.payment_status,
    paymentProvider: row.payment_provider,
    paymentAmount: row.payment_amount,
    paymentReference: row.payment_reference,
    paymentCompletedAt: row.payment_completed_at,
    expiresAt: row.expires_at,
    usedAt: row.used_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    canProceedToContract: isReady,
  };
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db.prepare(`
    SELECT s.*, o.public_id AS object_public_id, o.name AS object_name, o.address AS object_address
    FROM contract_access_sessions s
    JOIN objects o ON o.id = s.object_id
    WHERE s.public_id = ?
  `).get(publicId);

  return mapSession(row);
}

function findActiveReadyForObject(landlordId, objectId) {
  const db = getDb();
  const row = db.prepare(`
    SELECT s.*, o.public_id AS object_public_id, o.name AS object_name, o.address AS object_address
    FROM contract_access_sessions s
    JOIN objects o ON o.id = s.object_id
    WHERE s.landlord_id = ?
      AND s.object_id = ?
      AND s.payment_status = ?
      AND s.condition_completed_at IS NOT NULL
      AND s.attestation_completed_at IS NOT NULL
      AND s.used_at IS NULL
      AND datetime(s.expires_at) > datetime('now')
    ORDER BY s.created_at DESC
    LIMIT 1
  `).get(landlordId, objectId, PAYMENT_STATUS.COMPLETED);

  const session = mapSession(row);
  return session?.canProceedToContract ? session : null;
}

function createSession({ landlordId, objectId }) {
  const db = getDb();
  const publicId = generateContractAccessSessionPublicId();
  const now = new Date();

  db.prepare(`
    INSERT INTO contract_access_sessions (
      public_id, landlord_id, object_id, status,
      ownership_checks_json, payment_status, payment_amount, expires_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    publicId,
    landlordId,
    objectId,
    SESSION_STATUS.OWNERSHIP_PENDING,
    '[]',
    PAYMENT_STATUS.PENDING,
    CONTRACT_ACCESS_FEE_EUR,
    sessionExpiresAt(now)
  );

  return findByPublicId(publicId);
}

function saveConditionSnapshot(publicId, landlordId, conditionSnapshot) {
  const db = getDb();
  const result = db.prepare(`
    UPDATE contract_access_sessions
    SET
      condition_snapshot_json = ?,
      condition_completed_at = datetime('now'),
      status = ?,
      updated_at = datetime('now')
    WHERE public_id = ? AND landlord_id = ?
  `).run(
    JSON.stringify(conditionSnapshot),
    SESSION_STATUS.OWNERSHIP_PENDING,
    publicId,
    landlordId
  );

  return result.changes > 0 ? findByPublicId(publicId) : null;
}

function saveAttestation(publicId, landlordId, {
  attestation,
  ownershipChecks,
  authorizationType,
}) {
  const db = getDb();
  const allPassed = ownershipChecks.every((c) => c.status === CHECK_STATUS.PASSED);

  const result = db.prepare(`
    UPDATE contract_access_sessions
    SET
      attestation_json = ?,
      attestation_completed_at = datetime('now'),
      ownership_checks_json = ?,
      ownership_approved_at = ?,
      authorization_type = ?,
      status = ?,
      updated_at = datetime('now')
    WHERE public_id = ? AND landlord_id = ?
  `).run(
    JSON.stringify(attestation),
    JSON.stringify(ownershipChecks),
    allPassed ? new Date().toISOString() : null,
    authorizationType || null,
    allPassed ? SESSION_STATUS.PAYMENT_PENDING : SESSION_STATUS.OWNERSHIP_PENDING,
    publicId,
    landlordId
  );

  return result.changes > 0 ? findByPublicId(publicId) : null;
}

function completePayment(publicId, landlordId, { provider, reference }) {
  const db = getDb();
  const result = db.prepare(`
    UPDATE contract_access_sessions
    SET
      payment_status = ?,
      payment_provider = ?,
      payment_reference = ?,
      payment_completed_at = datetime('now'),
      status = ?,
      updated_at = datetime('now')
    WHERE public_id = ? AND landlord_id = ?
  `).run(
    PAYMENT_STATUS.COMPLETED,
    provider,
    reference,
    SESSION_STATUS.READY,
    publicId,
    landlordId
  );

  return result.changes > 0 ? findByPublicId(publicId) : null;
}

function markUsed(publicId, landlordId) {
  const db = getDb();
  db.prepare(`
    UPDATE contract_access_sessions
    SET used_at = datetime('now'), status = ?, updated_at = datetime('now')
    WHERE public_id = ? AND landlord_id = ?
  `).run(SESSION_STATUS.USED, publicId, landlordId);
}

function countActiveContractsForObject(objectId) {
  const db = getDb();
  return db
    .prepare(`
    SELECT COUNT(*) AS count
    FROM contracts
    WHERE object_id = ?
      AND status IN ('active', 'pending')
  `)
    .get(objectId).count;
}

module.exports = {
  findByPublicId,
  findActiveReadyForObject,
  createSession,
  saveConditionSnapshot,
  saveAttestation,
  completePayment,
  markUsed,
  countActiveContractsForObject,
};
