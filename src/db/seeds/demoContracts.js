const bcrypt = require('bcryptjs');
const { ROLES } = require('../../constants/roles');
const {
  generateUserPublicId,
  generateObjectPublicId,
  generateContractPublicId,
} = require('../../utils/publicId');

function seedDemoContracts(db) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get('demo@ugovorapp.hr');
  if (existing) return;

  const landlord = db.prepare(`
    INSERT INTO users (public_id, email, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    generateUserPublicId(),
    'landlord-demo@ugovorapp.hr',
    bcrypt.hashSync('demo123', 10),
    'Marko Stanodavac',
    ROLES.IZNAJMLJIVAC
  );

  const tenant = db.prepare(`
    INSERT INTO users (public_id, email, password_hash, full_name, role)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    generateUserPublicId(),
    'demo@ugovorapp.hr',
    bcrypt.hashSync('demo123', 10),
    'Ana Stanojmoprimac',
    ROLES.KORISNIK
  );

  const object = db.prepare(`
    INSERT INTO objects (
      public_id, owner_id, name, type, address, city, county, country,
      size_sqm, verification_status, details_json, submitted_at, verified_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `).run(
    generateObjectPublicId(),
    landlord.lastInsertRowid,
    'Stan — Ilica 42',
    'stan',
    'Ilica 42',
    'Zagreb',
    'Grad Zagreb',
    'Hrvatska',
    65,
    'approved',
    JSON.stringify({
      type: 'stan',
      address: 'Ilica 42',
      city: 'Zagreb',
      county: 'Grad Zagreb',
      country: 'Hrvatska',
      areaSqm: 65,
      verificationStatus: 'approved',
    })
  );

  const activeContract = db.prepare(`
    INSERT INTO contracts (
      public_id, object_id, landlord_id, status, starts_at, ends_at,
      deposit_amount, monthly_rent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    generateContractPublicId(),
    object.lastInsertRowid,
    landlord.lastInsertRowid,
    'active',
    '2025-09-01',
    '2026-08-31',
    1300,
    650
  );

  db.prepare(`
    INSERT INTO contract_participants (contract_id, user_id, role, is_holder)
    VALUES (?, ?, ?, ?)
  `).run(activeContract.lastInsertRowid, tenant.lastInsertRowid, 'stanojmoprimac', 1);

  const archived1 = db.prepare(`
    INSERT INTO contracts (
      public_id, object_id, landlord_id, status, starts_at, ends_at,
      deposit_amount, monthly_rent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    generateContractPublicId(),
    object.lastInsertRowid,
    landlord.lastInsertRowid,
    'archived',
    '2023-01-01',
    '2024-12-31',
    1200,
    580
  );

  db.prepare(`
    INSERT INTO contract_participants (contract_id, user_id, role, is_holder)
    VALUES (?, ?, ?, ?)
  `).run(archived1.lastInsertRowid, tenant.lastInsertRowid, 'stanojmoprimac', 1);

  const archived2 = db.prepare(`
    INSERT INTO contracts (
      public_id, object_id, landlord_id, status, starts_at, ends_at,
      deposit_amount, monthly_rent
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    generateContractPublicId(),
    object.lastInsertRowid,
    landlord.lastInsertRowid,
    'terminated',
    '2021-06-01',
    '2022-05-31',
    1000,
    520
  );

  db.prepare(`
    INSERT INTO contract_participants (contract_id, user_id, role, is_holder)
    VALUES (?, ?, ?, ?)
  `).run(archived2.lastInsertRowid, tenant.lastInsertRowid, 'sustanar', 0);
}

module.exports = { seedDemoContracts };
