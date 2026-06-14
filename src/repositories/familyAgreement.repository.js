const { getDb } = require('../db/init');
const { generateFamilyAgreementPublicId } = require('../utils/publicId');
const {
  FAMILY_AGREEMENT_STATUS,
  FAMILY_AGREEMENT_STATUS_LABELS,
  FAMILY_MEMBER_ROLE_LABELS,
} = require('../constants/familyAgreement');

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
  const members = Array.isArray(payload.members) ? payload.members : [];

  return {
    id: row.public_id,
    title: row.title,
    status: row.status,
    statusLabel: FAMILY_AGREEMENT_STATUS_LABELS[row.status] || row.status,
    propertyLabel: payload.propertyLabel || '',
    startsAt: payload.startsAt || null,
    endsAt: payload.endsAt || null,
    monthlyContribution: payload.monthlyContribution ?? null,
    houseRules: payload.houseRules || '',
    members: members.map((member) => ({
      fullName: member.fullName,
      role: member.role,
      roleLabel: FAMILY_MEMBER_ROLE_LABELS[member.role] || member.role,
    })),
    notes: payload.notes || '',
    signedAt: row.signed_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    isLight: true,
  };
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM family_agreements WHERE public_id = ?').get(publicId);
  return mapAgreement(row);
}

function findRowByPublicId(publicId) {
  const db = getDb();
  return db.prepare('SELECT * FROM family_agreements WHERE public_id = ?').get(publicId);
}

function listForLandlord(landlordId) {
  const db = getDb();
  const rows = db
    .prepare(
      `
      SELECT *
      FROM family_agreements
      WHERE landlord_id = ?
      ORDER BY created_at DESC
    `
    )
    .all(landlordId);

  return rows.map(mapAgreement);
}

function create({ landlordId, objectId = null, title, payload, status, signedAt = null }) {
  const db = getDb();
  const publicId = generateFamilyAgreementPublicId();
  const result = db
    .prepare(
      `
      INSERT INTO family_agreements (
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
    .run(
      publicId,
      landlordId,
      objectId,
      status,
      title,
      JSON.stringify(payload),
      signedAt
    );

  return findByPublicId(publicId);
}

module.exports = {
  mapAgreement,
  findByPublicId,
  findRowByPublicId,
  listForLandlord,
  create,
};
