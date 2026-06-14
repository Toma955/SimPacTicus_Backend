const { getRoleMeta, getRoleCategory } = require('../constants/roles');
const permissionService = require('../services/permission.service');
const { generateUserPublicId } = require('../utils/publicId');

function toPublicUser(row) {
  if (!row) return null;

  const meta = getRoleMeta(row.role);

  return {
    id: row.public_id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    roleLabel: meta?.label || row.role,
    roleCategory: getRoleCategory(row.role),
    oib: row.oib || null,
    gender: row.gender || null,
    dateOfBirth: row.date_of_birth || null,
    identityVerified: !!row.identity_verified,
    permissions: permissionService.getUserPermissions(row.role),
    createdAt: row.created_at,
  };
}

function findByEmail(email) {
  const { getDb } = require('../db/init');
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function findById(id) {
  const { getDb } = require('../db/init');
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE id = ?').get(id);
}

function findByPublicId(publicId) {
  const { getDb } = require('../db/init');
  const db = getDb();
  return db.prepare('SELECT * FROM users WHERE public_id = ?').get(publicId);
}

function create({
  email,
  passwordHash,
  fullName,
  role,
  oib = null,
  gender = null,
  dateOfBirth = null,
}) {
  const { getDb } = require('../db/init');
  const db = getDb();
  const publicId = generateUserPublicId();
  const result = db.prepare(`
    INSERT INTO users (public_id, email, password_hash, full_name, role, oib, gender, date_of_birth)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(publicId, email, passwordHash, fullName, role, oib, gender, dateOfBirth);

  return findById(result.lastInsertRowid);
}

function listRoles() {
  const { getDb } = require('../db/init');
  const db = getDb();
  return db.prepare(`
    SELECT key, label, category, description
    FROM roles
    ORDER BY category, label
  `).all();
}

module.exports = {
  toPublicUser,
  findByEmail,
  findById,
  findByPublicId,
  create,
  listRoles,
};
