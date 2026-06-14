const { getDb } = require('../db/init');
const { generateObjectPublicId } = require('../utils/publicId');
const { normalizeVerificationStatus } = require('../constants/verification');

function parseDetails(row) {
  try {
    return JSON.parse(row.details_json || '{}');
  } catch {
    return {};
  }
}

function toPublicObject(row, ownerPublicId = null) {
  if (!row) return null;

  const details = parseDetails(row);
  const verificationStatus = normalizeVerificationStatus(row.verification_status);

  return {
    id: row.public_id,
    ownerId: ownerPublicId,
    name: row.name,
    type: row.type,
    address: row.address || details.address || '',
    city: row.city || details.city || '',
    county: row.county || details.county || '',
    country: row.country || details.country || 'Hrvatska',
    locationType: row.location_type || details.locationType || null,
    areaSqm: row.size_sqm ?? details.areaSqm ?? null,
    verificationStatus,
    submittedAt: row.submitted_at || details.submittedAt || null,
    verifiedAt: row.verified_at || details.verifiedAt || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    ...details,
    id: row.public_id,
    verificationStatus,
  };
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db.prepare(`
    SELECT o.*, u.public_id AS owner_public_id
    FROM objects o
    JOIN users u ON u.id = o.owner_id
    WHERE o.public_id = ?
  `).get(publicId);

  if (!row) return null;
  return toPublicObject(row, row.owner_public_id);
}

function findRowByPublicId(publicId) {
  const db = getDb();
  return db.prepare('SELECT * FROM objects WHERE public_id = ?').get(publicId);
}

function findByOwnerId(ownerId) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT o.*, u.public_id AS owner_public_id
    FROM objects o
    JOIN users u ON u.id = o.owner_id
    WHERE o.owner_id = ?
    ORDER BY o.created_at DESC
  `).all(ownerId);

  return rows.map((row) => toPublicObject(row, row.owner_public_id));
}

function countByOwnerId(ownerId) {
  const db = getDb();
  return db
    .prepare('SELECT COUNT(*) AS count FROM objects WHERE owner_id = ?')
    .get(ownerId).count;
}

function create({ ownerId, payload }) {
  const db = getDb();
  const publicId = generateObjectPublicId();
  const verificationStatus = normalizeVerificationStatus(
    payload.verificationStatus || 'pending_verification'
  );

  const details = { ...payload };
  delete details.id;
  delete details.createdAt;

  const result = db.prepare(`
    INSERT INTO objects (
      public_id, owner_id, name, type, address, city, county, country,
      location_type, size_sqm, verification_status, details_json,
      submitted_at, verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    publicId,
    ownerId,
    payload.name,
    payload.type || 'stan',
    payload.address || '',
    payload.city || '',
    payload.county || '',
    payload.country || 'Hrvatska',
    payload.locationType || null,
    payload.areaSqm ?? null,
    verificationStatus,
    JSON.stringify(details),
    payload.submittedAt || new Date().toISOString(),
    payload.verifiedAt || null
  );

  return findByPublicId(publicId);
}

function removeByPublicId(publicId, ownerId) {
  const db = getDb();
  const result = db.prepare(`
    DELETE FROM objects
    WHERE public_id = ? AND owner_id = ?
  `).run(publicId, ownerId);

  return result.changes > 0;
}

module.exports = {
  toPublicObject,
  findByPublicId,
  findRowByPublicId,
  findByOwnerId,
  countByOwnerId,
  create,
  removeByPublicId,
};
