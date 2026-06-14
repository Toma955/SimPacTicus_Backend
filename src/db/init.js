const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const config = require('../config');
const { ROLES } = require('../constants/roles');
const { generateUserPublicId } = require('../utils/publicId');
const { runMigrations } = require('./migrate');
const { seedRolesAndPermissions } = require('./seeds/roles');
const { seedDemoContracts } = require('./seeds/demoContracts');

let db;

function getDb() {
  if (!db) {
    const dir = path.dirname(config.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    db = new Database(config.dbPath);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');

    const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    db.exec(schema);

    seedRolesAndPermissions(db);
    runMigrations(db);
    seedAdmin();
    seedDemoContracts(db);
  }

  return db;
}

function seedAdmin() {
  const existing = db.prepare('SELECT id FROM users WHERE role = ?').get(ROLES.ADMIN);
  if (existing) return;

  const passwordHash = bcrypt.hashSync('admin123', 10);
  db.prepare(`
    INSERT INTO users (public_id, email, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(generateUserPublicId(), 'admin@app.local', passwordHash, 'System Admin', ROLES.ADMIN);
}

module.exports = { getDb };
