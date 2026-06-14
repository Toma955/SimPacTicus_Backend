const { getDb } = require('../db/init');
const { generateRoommateAgreementPublicId } = require('../utils/publicId');
const {
  ROOMMATE_AGREEMENT_STATUS,
  ROOMMATE_AGREEMENT_STATUS_LABELS,
} = require('../constants/roommateAgreement');

function parsePayload(raw) {
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

function mapParticipants(participants) {
  return (Array.isArray(participants) ? participants : []).map((participant) => ({
    name: participant.fullName,
    fullName: participant.fullName,
    isHolder: !!participant.isHolder,
    role: participant.isHolder ? 'nositelj' : 'cimer',
    roleLabel: participant.isHolder ? 'Nositelj sporazuma' : 'Cimer',
    sharePercent: participant.sharePercent ?? null,
  }));
}

function mapAgreement(row) {
  if (!row) return null;

  const payload = parsePayload(row.payload_json);
  const participants = mapParticipants(payload.participants);

  return {
    id: row.public_id,
    contractId: row.contract_public_id || null,
    title: row.title,
    status: row.status,
    statusLabel: ROOMMATE_AGREEMENT_STATUS_LABELS[row.status] || row.status,
    objectName: payload.objectName || row.object_name || '',
    startsAt: payload.startsAt || null,
    endsAt: payload.endsAt || null,
    rentSplit: payload.rentSplit || '',
    rulesSummary: payload.rulesSummary || payload.houseRules || '',
    participants,
    notes: payload.notes || '',
    signedAt: row.signed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT ra.*, c.public_id AS contract_public_id, o.name AS object_name
      FROM roommate_agreements ra
      LEFT JOIN contracts c ON c.id = ra.contract_id
      LEFT JOIN objects o ON o.id = c.object_id
      WHERE ra.public_id = ?
    `
    )
    .get(publicId);
  return mapAgreement(row);
}

function findRowByPublicId(publicId) {
  const db = getDb();
  return db.prepare('SELECT * FROM roommate_agreements WHERE public_id = ?').get(publicId);
}

function listForHolder(holderId) {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT ra.*, c.public_id AS contract_public_id, o.name AS object_name
      FROM roommate_agreements ra
      LEFT JOIN contracts c ON c.id = ra.contract_id
      LEFT JOIN objects o ON o.id = c.object_id
      WHERE ra.holder_id = ?
      ORDER BY ra.created_at DESC
    `
    )
    .all(holderId);

  return rows.map(mapAgreement);
}

function create({ holderId, contractId, title, payload, status, signedAt = null }) {
  const db = getDb();
  const publicId = generateRoommateAgreementPublicId();
  const result = db
    .prepare(
      `
      INSERT INTO roommate_agreements (
        public_id,
        holder_id,
        contract_id,
        status,
        title,
        payload_json,
        signed_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    )
    .run(publicId, holderId, contractId, status, title, JSON.stringify(payload), signedAt);

  return findByPublicId(publicId);
}

module.exports = {
  mapAgreement,
  findByPublicId,
  findRowByPublicId,
  listForHolder,
  create,
};
