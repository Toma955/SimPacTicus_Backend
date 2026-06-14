const { generateUserPublicId, generateObjectPublicId, generateContractPublicId } = require('../utils/publicId');

function runMigrations(db) {
  const currentVersion = db.pragma('user_version', { simple: true });

  if (currentVersion < 2) {
    migrateUsersToV2(db);
    db.pragma('user_version = 2');
  }

  if (db.pragma('user_version', { simple: true }) < 3) {
    migrateToV3PublicIds(db);
    db.pragma('user_version = 3');
  }

  if (db.pragma('user_version', { simple: true }) < 4) {
    migrateToV4ContractDocument(db);
    db.pragma('user_version = 4');
  }

  if (db.pragma('user_version', { simple: true }) < 5) {
    migrateToV5ContractAccessSessions(db);
    db.pragma('user_version = 5');
  }

  if (db.pragma('user_version', { simple: true }) < 6) {
    migrateToV6ConditionAttestation(db);
    db.pragma('user_version = 6');
  }

  if (db.pragma('user_version', { simple: true }) < 7) {
    migrateToV7UserTermsAcceptances(db);
    db.pragma('user_version = 7');
  }

  if (db.pragma('user_version', { simple: true }) < 8) {
    migrateToV8UserProfileFields(db);
    db.pragma('user_version = 8');
  }

  if (db.pragma('user_version', { simple: true }) < 9) {
    migrateToV9Agencies(db);
    db.pragma('user_version = 9');
  }

  if (db.pragma('user_version', { simple: true }) < 10) {
    migrateToV10FamilyAgreements(db);
    db.pragma('user_version = 10');
  }

  if (db.pragma('user_version', { simple: true }) < 11) {
    migrateToV11RoommateAgreements(db);
    db.pragma('user_version = 11');
  }

  if (db.pragma('user_version', { simple: true }) < 12) {
    migrateToV12PosudbaStana(db);
    db.pragma('user_version = 12');
  }

  if (db.pragma('user_version', { simple: true }) < 13) {
    migrateToV13AgencyLegalEntityType(db);
    db.pragma('user_version = 13');
  }
}

function usersNeedsMigration(db) {
  const table = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='users'")
    .get();

  if (!table) return false;

  const columns = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
  return !columns.includes('identity_verified') || !columns.includes('oib');
}

function migrateUsersToV2(db) {
  if (!usersNeedsMigration(db)) return;

  db.exec(`
    PRAGMA foreign_keys = OFF;

    ALTER TABLE users RENAME TO users_legacy;

    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      oib TEXT,
      identity_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (role) REFERENCES roles(key)
    );

    INSERT INTO users (id, email, password_hash, full_name, role, created_at, updated_at)
    SELECT id, email, password_hash, full_name, role, created_at, updated_at
    FROM users_legacy;

    DROP TABLE users_legacy;

    PRAGMA foreign_keys = ON;
  `);
}

function columnExists(db, table, column) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all().map((c) => c.name);
  return columns.includes(column);
}

function migrateToV3PublicIds(db) {
  migrateUsersPublicId(db);
  migrateObjectsExpanded(db);
  migrateContractsPublicId(db);
}

function migrateUsersPublicId(db) {
  if (columnExists(db, 'users', 'public_id')) return;

  db.exec(`
    ALTER TABLE users ADD COLUMN public_id TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_users_public_id ON users(public_id);
  `);

  const users = db.prepare('SELECT id FROM users WHERE public_id IS NULL').all();
  const update = db.prepare('UPDATE users SET public_id = ? WHERE id = ?');
  for (const user of users) {
    update.run(generateUserPublicId(), user.id);
  }

  db.exec(`
    CREATE TABLE users_v3 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL UNIQUE,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      oib TEXT,
      identity_verified INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (role) REFERENCES roles(key)
    );

    INSERT INTO users_v3 (
      id, public_id, email, password_hash, full_name, role, oib,
      identity_verified, created_at, updated_at
    )
    SELECT
      id, public_id, email, password_hash, full_name, role, oib,
      identity_verified, created_at, updated_at
    FROM users;

    DROP TABLE users;
    ALTER TABLE users_v3 RENAME TO users;

    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
  `);
}

function migrateObjectsExpanded(db) {
  if (columnExists(db, 'objects', 'public_id') && columnExists(db, 'objects', 'details_json')) {
    return;
  }

  const legacyObjects = db.prepare('SELECT * FROM objects').all();

  db.exec(`
    PRAGMA foreign_keys = OFF;

    CREATE TABLE objects_v3 (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL UNIQUE,
      owner_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'stan',
      address TEXT,
      city TEXT,
      county TEXT,
      country TEXT DEFAULT 'Hrvatska',
      location_type TEXT,
      size_sqm REAL,
      verification_status TEXT NOT NULL DEFAULT 'pending_verification'
        CHECK (verification_status IN ('draft', 'pending_verification', 'approved', 'rejected')),
      details_json TEXT NOT NULL DEFAULT '{}',
      submitted_at TEXT,
      verified_at TEXT,
      verified_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (verified_by) REFERENCES users(id)
    );
  `);

  const insert = db.prepare(`
    INSERT INTO objects_v3 (
      id, public_id, owner_id, name, type, address, size_sqm,
      verification_status, details_json, verified_at, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const obj of legacyObjects) {
    let status = 'pending_verification';
    if (obj.verification_status === 'verified') status = 'approved';
    else if (obj.verification_status === 'rejected') status = 'rejected';
    else if (obj.verification_status === 'draft') status = 'draft';

    insert.run(
      obj.id,
      generateObjectPublicId(),
      obj.owner_id,
      obj.name,
      obj.type || 'stan',
      obj.address,
      obj.size_sqm,
      status,
      '{}',
      obj.verified_at || null,
      obj.created_at,
      obj.updated_at
    );
  }

  db.exec(`
    DROP TABLE objects;
    ALTER TABLE objects_v3 RENAME TO objects;

    CREATE INDEX IF NOT EXISTS idx_objects_owner ON objects(owner_id);
    CREATE INDEX IF NOT EXISTS idx_objects_verification ON objects(verification_status);
    CREATE INDEX IF NOT EXISTS idx_objects_public_id ON objects(public_id);

    PRAGMA foreign_keys = ON;
  `);
}

function migrateContractsPublicId(db) {
  if (!columnExists(db, 'contracts', 'details_json')) {
    db.exec(`ALTER TABLE contracts ADD COLUMN details_json TEXT NOT NULL DEFAULT '{}';`);
  }

  if (columnExists(db, 'contracts', 'public_id')) return;

  db.exec(`
    ALTER TABLE contracts ADD COLUMN public_id TEXT;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_contracts_public_id ON contracts(public_id);
  `);

  const contracts = db.prepare('SELECT id FROM contracts WHERE public_id IS NULL').all();
  const update = db.prepare('UPDATE contracts SET public_id = ? WHERE id = ?');
  for (const contract of contracts) {
    update.run(generateContractPublicId(), contract.id);
  }
}

function migrateToV4ContractDocument(db) {
  if (!columnExists(db, 'contracts', 'document_hash')) {
    db.exec(`
      ALTER TABLE contracts ADD COLUMN document_hash TEXT;
      ALTER TABLE contracts ADD COLUMN document_url TEXT;
      ALTER TABLE contracts ADD COLUMN document_generated_at TEXT;
      ALTER TABLE contracts ADD COLUMN document_version TEXT;
    `);
  }
}

function migrateToV5ContractAccessSessions(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS contract_access_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL UNIQUE,
      landlord_id INTEGER NOT NULL,
      object_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'ownership_pending'
        CHECK (status IN (
          'ownership_pending', 'ownership_approved', 'payment_pending',
          'ready', 'used', 'expired'
        )),
      ownership_checks_json TEXT NOT NULL DEFAULT '[]',
      ownership_approved_at TEXT,
      authorization_type TEXT CHECK (authorization_type IN ('identity', 'power_of_attorney')),
      payment_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (payment_status IN ('pending', 'completed', 'failed')),
      payment_provider TEXT CHECK (payment_provider IN ('google_pay', 'apple_pay', 'aircash', 'revolut')),
      payment_amount REAL NOT NULL DEFAULT 30,
      payment_reference TEXT,
      payment_completed_at TEXT,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (landlord_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (object_id) REFERENCES objects(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_contract_access_landlord ON contract_access_sessions(landlord_id);
    CREATE INDEX IF NOT EXISTS idx_contract_access_object ON contract_access_sessions(object_id);
    CREATE INDEX IF NOT EXISTS idx_contract_access_status ON contract_access_sessions(status);
  `);
}

function migrateToV6ConditionAttestation(db) {
  if (!columnExists(db, 'contract_access_sessions', 'condition_snapshot_json')) {
    db.exec(`
      ALTER TABLE contract_access_sessions ADD COLUMN condition_snapshot_json TEXT NOT NULL DEFAULT '{}';
      ALTER TABLE contract_access_sessions ADD COLUMN attestation_json TEXT NOT NULL DEFAULT '{}';
      ALTER TABLE contract_access_sessions ADD COLUMN condition_completed_at TEXT;
      ALTER TABLE contract_access_sessions ADD COLUMN attestation_completed_at TEXT;
    `);
  }
}

function migrateToV7UserTermsAcceptances(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_terms_acceptances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      terms_id TEXT NOT NULL,
      terms_version TEXT NOT NULL,
      user_agent TEXT,
      accepted_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      UNIQUE (user_id, terms_id, terms_version)
    );

    CREATE INDEX IF NOT EXISTS idx_terms_acceptances_user ON user_terms_acceptances(user_id);
  `);
}

function migrateToV8UserProfileFields(db) {
  if (!columnExists(db, 'users', 'gender')) {
    db.exec(`ALTER TABLE users ADD COLUMN gender TEXT;`);
  }
  if (!columnExists(db, 'users', 'date_of_birth')) {
    db.exec(`ALTER TABLE users ADD COLUMN date_of_birth TEXT;`);
  }
}

function migrateToV9Agencies(db) {
  if (!columnExists(db, 'agencies', 'public_id')) {
    db.exec(`ALTER TABLE agencies ADD COLUMN public_id TEXT;`);
  }
  if (!columnExists(db, 'agencies', 'contact_person')) {
    db.exec(`ALTER TABLE agencies ADD COLUMN contact_person TEXT;`);
  }
  if (!columnExists(db, 'agencies', 'verified_status')) {
    db.exec(`
      ALTER TABLE agencies ADD COLUMN verified_status TEXT NOT NULL DEFAULT 'pending'
        CHECK (verified_status IN ('pending', 'verified', 'rejected'));
    `);
  }
  if (!columnExists(db, 'agencies', 'verified_at')) {
    db.exec(`ALTER TABLE agencies ADD COLUMN verified_at TEXT;`);
  }
  if (!columnExists(db, 'agency_members', 'member_role')) {
    db.exec(`
      ALTER TABLE agency_members ADD COLUMN member_role TEXT NOT NULL DEFAULT 'owner'
        CHECK (member_role IN ('owner', 'admin', 'agent'));
    `);
  }

  db.exec(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_agencies_public_id ON agencies(public_id);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_agencies_oib ON agencies(oib);
  `);

  const agenciesWithoutPublicId = db
    .prepare(`SELECT id FROM agencies WHERE public_id IS NULL OR public_id = ''`)
    .all();
  if (agenciesWithoutPublicId.length > 0) {
    const { generateAgencyPublicId } = require('../utils/publicId');
    const update = db.prepare(`UPDATE agencies SET public_id = ? WHERE id = ?`);
    agenciesWithoutPublicId.forEach((row) => {
      update.run(generateAgencyPublicId(), row.id);
    });
  }
}

function migrateToV10FamilyAgreements(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS family_agreements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL UNIQUE,
      landlord_id INTEGER NOT NULL,
      object_id INTEGER,
      status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'active', 'archived')),
      title TEXT NOT NULL,
      payload_json TEXT NOT NULL DEFAULT '{}',
      signed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (landlord_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (object_id) REFERENCES objects(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_family_agreements_landlord ON family_agreements(landlord_id);
    CREATE INDEX IF NOT EXISTS idx_family_agreements_status ON family_agreements(status);
  `);
}

function migrateToV11RoommateAgreements(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS roommate_agreements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL UNIQUE,
      holder_id INTEGER NOT NULL,
      contract_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'active', 'archived')),
      title TEXT NOT NULL,
      payload_json TEXT NOT NULL DEFAULT '{}',
      signed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (holder_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_roommate_agreements_holder ON roommate_agreements(holder_id);
    CREATE INDEX IF NOT EXISTS idx_roommate_agreements_contract ON roommate_agreements(contract_id);
    CREATE INDEX IF NOT EXISTS idx_roommate_agreements_status ON roommate_agreements(status);
  `);
}

function migrateToV12PosudbaStana(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS posudba_stana_agreements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      public_id TEXT NOT NULL UNIQUE,
      landlord_id INTEGER NOT NULL,
      object_id INTEGER,
      status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'active', 'archived')),
      title TEXT NOT NULL,
      payload_json TEXT NOT NULL DEFAULT '{}',
      signed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (landlord_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (object_id) REFERENCES objects(id) ON DELETE SET NULL
    );

    CREATE INDEX IF NOT EXISTS idx_posudba_stana_landlord ON posudba_stana_agreements(landlord_id);
    CREATE INDEX IF NOT EXISTS idx_posudba_stana_status ON posudba_stana_agreements(status);
  `);
}

function migrateToV13AgencyLegalEntityType(db) {
  if (!columnExists(db, 'agencies', 'legal_entity_type')) {
    db.exec(`ALTER TABLE agencies ADD COLUMN legal_entity_type TEXT;`);
  }
}

module.exports = { runMigrations };
