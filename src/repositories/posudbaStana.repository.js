const { getDb } = require('../db/init');
const { generatePosudbaStanaPublicId } = require('../utils/publicId');
const { POSUDBA_STATUS, POSUDBA_STATUS_LABELS } = require('../constants/posudbaStana');

function parsePayload(raw) {
  try {
    return JSON.parse(raw || '{}');
  } catch {
    return {};
  }
}

function mapAgreement(row) {
  if (!row) return null;

  const payload = parsePayload(row.payload_json);

  return {
    id: row.public_id,
    title: row.title,
    status: row.status,
    statusLabel: POSUDBA_STATUS_LABELS[row.status] || row.status,
    propertyLabel: payload.propertyLabel || '',
    borrowerFullName: payload.borrowerFullName || '',
    borrowerEmail: payload.borrowerEmail || '',
    purpose: payload.purpose || '',
    startsAt: payload.startsAt || null,
    endsAt: payload.endsAt || null,
    utilitiesNote: payload.utilitiesNote || '',
    conditions: payload.conditions || '',
    notes: payload.notes || '',
    signedAt: row.signed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isFreeUse: true,
  };
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM posudba_stana_agreements WHERE public_id = ?').get(publicId);
  return mapAgreement(row);
}

function findRowByPublicId(publicId) {
  const db = getDb();
  return db.prepare('SELECT * FROM posudba_stana_agreements WHERE public_id = ?').get(publicId);
}

function listForLandlord(landlordId) {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT *
      FROM posudba_stana_agreements
      WHERE landlord_id = ?
      ORDER BY created_at DESC
    `
    )
    .all(landlordId);

  return rows.map(mapAgreement);
}

function create({ landlordId, objectId = null, title, payload, status, signedAt = null }) {
  const db = getDb();
  const publicId = generatePosudbaStanaPublicId();
  const result = db
    .prepare(
      `
      INSERT INTO posudba_stana_agreements (
        public_id,
        landlord_id,
        object_id,
        status,
        title,
        payload_json,
        signed_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    )
    .run(publicId, landlordId, objectId, status, title, JSON.stringify(payload), signedAt);

  return findByPublicId(publicId);
}

module.exports = {
  mapAgreement,
  findByPublicId,
  findRowByPublicId,
  listForLandlord,
  create,
};
