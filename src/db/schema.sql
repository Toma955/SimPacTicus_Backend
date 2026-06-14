-- ============================================================
-- CORE DB (MVP: SQLite → produkcija: PostgreSQL)
-- Account, objekti, ugovori, plaćanja, verifikacije
-- ============================================================

CREATE TABLE IF NOT EXISTS roles (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('system', 'external', 'agency', 'internal')),
  description TEXT
);

CREATE TABLE IF NOT EXISTS permissions (
  key TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  module TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_key TEXT NOT NULL,
  permission_key TEXT NOT NULL,
  PRIMARY KEY (role_key, permission_key),
  FOREIGN KEY (role_key) REFERENCES roles(key) ON DELETE CASCADE,
  FOREIGN KEY (permission_key) REFERENCES permissions(key) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  public_id TEXT NOT NULL UNIQUE,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL,
  oib TEXT,
  gender TEXT,
  date_of_birth TEXT,
  identity_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (role) REFERENCES roles(key)
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_public_id ON users(public_id);

-- Agencije (pravne osobe / poslovni korisnici)
CREATE TABLE IF NOT EXISTS agencies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  public_id TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  oib TEXT NOT NULL UNIQUE,
  contact_email TEXT,
  contact_person TEXT,
  legal_entity_type TEXT,
  verified_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (verified_status IN ('pending', 'verified', 'rejected')),
  verified_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS agency_members (
  agency_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  member_role TEXT NOT NULL DEFAULT 'owner'
    CHECK (member_role IN ('owner', 'admin', 'agent')),
  PRIMARY KEY (agency_id, user_id),
  FOREIGN KEY (agency_id) REFERENCES agencies(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Obiteljski ugovor (light verzija)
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

-- Cimerski ugovori (strana korisnika / nositelj najma)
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

-- Posudba stana (besplatno korištenje)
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

-- Objekti (stanovi) — interni INTEGER id + javni public_id (nezavisno od OIB-a)
CREATE TABLE IF NOT EXISTS objects (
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

CREATE INDEX IF NOT EXISTS idx_objects_owner ON objects(owner_id);
CREATE INDEX IF NOT EXISTS idx_objects_verification ON objects(verification_status);
CREATE INDEX IF NOT EXISTS idx_objects_public_id ON objects(public_id);

-- Ugovori — interni id + javni public_id
CREATE TABLE IF NOT EXISTS contracts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  public_id TEXT NOT NULL UNIQUE,
  object_id INTEGER NOT NULL,
  landlord_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft'
    CHECK (status IN ('draft', 'pending', 'active', 'terminated', 'archived')),
  starts_at TEXT,
  ends_at TEXT,
  deposit_amount REAL,
  monthly_rent REAL,
  details_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (object_id) REFERENCES objects(id) ON DELETE CASCADE,
  FOREIGN KEY (landlord_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_contracts_landlord ON contracts(landlord_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contracts_public_id ON contracts(public_id);

CREATE TABLE IF NOT EXISTS contract_participants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contract_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('stanojmoprimac', 'sustanar')),
  is_holder INTEGER NOT NULL DEFAULT 0,
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE (contract_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_participants_user ON contract_participants(user_id);

-- Odgovori upitnika / klauzule (priprema)
CREATE TABLE IF NOT EXISTS contract_questionnaire_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contract_id INTEGER NOT NULL,
  category TEXT NOT NULL,
  question_key TEXT NOT NULL,
  answer_value TEXT,
  answered_by INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
  FOREIGN KEY (answered_by) REFERENCES users(id),
  UNIQUE (contract_id, question_key)
);

-- Plaćanja & jamčevina (Core DB)
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contract_id INTEGER NOT NULL,
  payer_id INTEGER NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('rent', 'deposit', 'utilities', 'other')),
  amount REAL NOT NULL,
  currency TEXT NOT NULL DEFAULT 'EUR',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  provider TEXT CHECK (provider IN ('apple_pay', 'google_pay', 'bank_transfer', 'escrow')),
  external_ref TEXT,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
  FOREIGN KEY (payer_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_payments_contract ON payments(contract_id);

-- Plan otplate (1 tjedan – 99 godina)
CREATE TABLE IF NOT EXISTS payment_plans (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contract_id INTEGER NOT NULL,
  duration_weeks INTEGER NOT NULL CHECK (duration_weeks >= 1),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  amount_type TEXT NOT NULL CHECK (amount_type IN ('fixed', 'variable')),
  schedule TEXT NOT NULL CHECK (schedule IN ('monthly_each', 'monthly_end')),
  optional_total REAL,
  split_enabled INTEGER NOT NULL DEFAULT 0,
  split_rules_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS payment_plan_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  plan_id INTEGER NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('stanarina', 'trosarine', 'polog')),
  amount REAL,
  amount_type TEXT NOT NULL CHECK (amount_type IN ('fixed', 'variable')),
  split_enabled INTEGER NOT NULL DEFAULT 0,
  split_rules_json TEXT,
  FOREIGN KEY (plan_id) REFERENCES payment_plans(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_payment_plans_contract ON payment_plans(contract_id);

-- Verifikacija identiteta
CREATE TABLE IF NOT EXISTS identity_verifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'in_review', 'verified', 'rejected')),
  verified_by INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- Sporovi (mediator)
CREATE TABLE IF NOT EXISTS disputes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contract_id INTEGER NOT NULL,
  type TEXT NOT NULL DEFAULT 'deposit',
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_review', 'resolved', 'escalated')),
  mediator_id INTEGER,
  resolution TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  resolved_at TEXT,
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE CASCADE,
  FOREIGN KEY (mediator_id) REFERENCES users(id)
);

-- Support ticketi
CREATE TABLE IF NOT EXISTS support_tickets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  subject TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
    CHECK (status IN ('open', 'in_progress', 'resolved', 'closed')),
  assigned_to INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (assigned_to) REFERENCES users(id)
);

-- Audit log (compliance)
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor_id INTEGER,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id INTEGER,
  metadata TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (actor_id) REFERENCES users(id)
);

-- ============================================================
-- MEDIA STORAGE — referenca na S3 (fajl nije u Core DB)
-- ============================================================

CREATE TABLE IF NOT EXISTS media_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  storage_key TEXT NOT NULL UNIQUE,
  storage_url TEXT NOT NULL,
  mime_type TEXT,
  file_size INTEGER,
  owner_id INTEGER,
  entity_type TEXT CHECK (entity_type IN ('user', 'object', 'contract', 'dispute', 'message')),
  entity_id INTEGER,
  category TEXT NOT NULL CHECK (category IN ('photo', 'video', 'document', 'call_recording')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (owner_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_media_entity ON media_files(entity_type, entity_id);

-- ============================================================
-- COMMUNICATION DB — poruke, notifikacije, log poziva
-- (MVP: SQLite tablice; visok volumen → MongoDB opcija)
-- ============================================================

CREATE TABLE IF NOT EXISTS conversations (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contract_id INTEGER,
  type TEXT NOT NULL DEFAULT 'direct' CHECK (type IN ('direct', 'contract', 'support')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (contract_id) REFERENCES contracts(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER NOT NULL,
  sender_id INTEGER NOT NULL,
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (conversation_id) REFERENCES conversations(id) ON DELETE CASCADE,
  FOREIGN KEY (sender_id) REFERENCES users(id)
);

CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);

CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  read_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

CREATE TABLE IF NOT EXISTS call_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conversation_id INTEGER,
  contract_id INTEGER,
  initiator_id INTEGER NOT NULL,
  call_type TEXT NOT NULL CHECK (call_type IN ('audio', 'video')),
  recording_media_id INTEGER,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id),
  FOREIGN KEY (contract_id) REFERENCES contracts(id),
  FOREIGN KEY (initiator_id) REFERENCES users(id),
  FOREIGN KEY (recording_media_id) REFERENCES media_files(id)
);
