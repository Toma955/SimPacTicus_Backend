const { getDb } = require('../db/init');
const { generateContractPublicId } = require('../utils/publicId');

const STATUS_LABELS = {
  draft: 'Nacrt',
  pending: 'Na potpis',
  active: 'Aktivan',
  terminated: 'Raskinut',
  archived: 'Arhiviran',
};

function parseDetails(row) {
  try {
    return JSON.parse(row.details_json || '{}');
  } catch {
    return {};
  }
}

function mapContract(row) {
  const details = parseDetails(row);
  return {
    id: row.public_id || row.id,
    status: row.status,
    statusLabel: STATUS_LABELS[row.status] || row.status,
    objectPublicId: row.object_public_id || details.objectPublicId || null,
    objectName: row.object_name,
    objectAddress: row.object_address,
    startsAt: row.starts_at,
    endsAt: row.ends_at,
    monthlyRent: row.monthly_rent,
    depositAmount: row.deposit_amount,
    landlordName: row.landlord_name,
    participantRole: row.participant_role || null,
    isHolder: !!row.is_holder,
    answers: details.answers || {},
    clauses: details.clauses || [],
    articles: details.articles || [],
    documentPackage: details.documentPackage || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    documentHash: row.document_hash || details.documentPackage?.integrity?.hash || null,
    documentUrl: row.document_url || null,
    documentGeneratedAt: row.document_generated_at || null,
    documentVersion: row.document_version || details.documentPackage?.version || null,
  };
}

function findForTenant(userId) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT
      c.*,
      o.name AS object_name,
      o.address AS object_address,
      o.public_id AS object_public_id,
      landlord.full_name AS landlord_name,
      cp.role AS participant_role,
      cp.is_holder
    FROM contracts c
    JOIN contract_participants cp ON cp.contract_id = c.id
    JOIN objects o ON o.id = c.object_id
    JOIN users landlord ON landlord.id = c.landlord_id
    WHERE cp.user_id = ?
    ORDER BY
      CASE c.status
        WHEN 'active' THEN 0
        WHEN 'pending' THEN 1
        WHEN 'draft' THEN 2
        WHEN 'terminated' THEN 3
        WHEN 'archived' THEN 4
        ELSE 5
      END,
      c.starts_at DESC
  `).all(userId);

  return rows.map(mapContract);
}

function findForLandlord(userId) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT
      c.*,
      o.name AS object_name,
      o.address AS object_address,
      landlord.full_name AS landlord_name,
      NULL AS participant_role,
      0 AS is_holder
    FROM contracts c
    JOIN objects o ON o.id = c.object_id
    JOIN users landlord ON landlord.id = c.landlord_id
    WHERE c.landlord_id = ?
    ORDER BY
      CASE c.status
        WHEN 'active' THEN 0
        WHEN 'pending' THEN 1
        WHEN 'draft' THEN 2
        WHEN 'terminated' THEN 3
        WHEN 'archived' THEN 4
        ELSE 5
      END,
      c.starts_at DESC
  `).all(userId);

  return rows.map(mapContract);
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db.prepare(`
    SELECT
      c.*,
      o.name AS object_name,
      o.address AS object_address,
      o.public_id AS object_public_id,
      landlord.full_name AS landlord_name,
      NULL AS participant_role,
      0 AS is_holder
    FROM contracts c
    JOIN objects o ON o.id = c.object_id
    JOIN users landlord ON landlord.id = c.landlord_id
    WHERE c.public_id = ?
  `).get(publicId);

  return row ? mapContract(row) : null;
}

function findRowByPublicId(publicId) {
  const db = getDb();
  return db.prepare('SELECT * FROM contracts WHERE public_id = ?').get(publicId);
}

function createDraft({ landlordId, objectId, objectPublicId, details }) {
  const db = getDb();
  const publicId = generateContractPublicId();
  const payload = {
    objectPublicId,
    answers: details?.answers || {},
    clauses: details?.clauses || [],
    articles: details?.articles || [],
  };

  db.prepare(`
    INSERT INTO contracts (public_id, object_id, landlord_id, status, details_json)
    VALUES (?, ?, ?, 'draft', ?)
  `).run(publicId, objectId, landlordId, JSON.stringify(payload));

  return findByPublicId(publicId);
}

function updateDraftDetails(publicId, landlordId, details) {
  const db = getDb();
  const row = findRowByPublicId(publicId);
  if (!row || row.landlord_id !== landlordId) return null;

  const existing = parseDetails(row);
  const merged = {
    ...existing,
    ...details,
  };

  db.prepare(`
    UPDATE contracts
    SET details_json = ?, updated_at = datetime('now')
    WHERE public_id = ?
  `).run(JSON.stringify(merged), publicId);

  return findByPublicId(publicId);
}

function saveQuestionnaireAnswers(publicId, landlordId, answers, answeredBy) {
  const db = getDb();
  const row = findRowByPublicId(publicId);
  if (!row || row.landlord_id !== landlordId) return null;

  const upsert = db.prepare(`
    INSERT INTO contract_questionnaire_answers (contract_id, category, question_key, answer_value, answered_by)
    VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(contract_id, question_key) DO UPDATE SET
      answer_value = excluded.answer_value,
      answered_by = excluded.answered_by,
      created_at = datetime('now')
  `);

  for (const [questionKey, answer] of Object.entries(answers)) {
    upsert.run(
      row.id,
      'wizard',
      questionKey,
      JSON.stringify(answer),
      answeredBy
    );
  }

  return findByPublicId(publicId);
}

function findParticipants(contractId) {
  const db = getDb();
  return db.prepare(`
    SELECT
      u.public_id,
      u.full_name,
      u.oib,
      cp.role,
      cp.is_holder
    FROM contract_participants cp
    JOIN users u ON u.id = cp.user_id
    WHERE cp.contract_id = ?
  `).all(contractId).map((row) => ({
    id: row.public_id,
    publicId: row.public_id,
    name: row.full_name,
    fullName: row.full_name,
    oib: row.oib,
    role: row.role,
    isHolder: !!row.is_holder,
  }));
}

function saveDocumentPackage(publicId, landlordId, documentPackage) {
  const db = getDb();
  const row = findRowByPublicId(publicId);
  if (!row || row.landlord_id !== landlordId) return null;

  const existing = parseDetails(row);
  const merged = {
    ...existing,
    documentPackage,
  };

  db.prepare(`
    UPDATE contracts
    SET
      details_json = ?,
      document_hash = ?,
      document_url = ?,
      document_generated_at = ?,
      document_version = ?,
      updated_at = datetime('now')
    WHERE public_id = ?
  `).run(
    JSON.stringify(merged),
    documentPackage.integrity?.hash || null,
    null,
    documentPackage.formedAt || new Date().toISOString(),
    documentPackage.version || null,
    publicId
  );

  return findByPublicId(publicId);
}

module.exports = {
  findForTenant,
  findForLandlord,
  findByPublicId,
  findRowByPublicId,
  createDraft,
  updateDraftDetails,
  saveQuestionnaireAnswers,
  findParticipants,
  saveDocumentPackage,
  STATUS_LABELS,
};
