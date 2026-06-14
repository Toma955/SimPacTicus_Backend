const { getDb } = require('../db/init');
const { generateAgencyPublicId } = require('../utils/publicId');
const { AGENCY_MEMBER_ROLES, AGENCY_VERIFICATION_STATUS } = require('../constants/agencies');

function mapAgency(row) {
  if (!row) return null;
  return {
    id: row.id,
    publicId: row.public_id,
    name: row.name,
    oib: row.oib,
    contactEmail: row.contact_email,
    contactPerson: row.contact_person,
    legalEntityType: row.legal_entity_type,
    verifiedStatus: row.verified_status,
    verifiedAt: row.verified_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapMembership(row) {
  if (!row) return null;
  return {
    agencyId: row.agency_id,
    userId: row.user_id,
    memberRole: row.member_role,
    agency: mapAgency(row),
  };
}

function findById(id) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM agencies WHERE id = ?').get(id);
  return mapAgency(row);
}

function findByPublicId(publicId) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM agencies WHERE public_id = ?').get(publicId);
  return mapAgency(row);
}

function findByOib(oib) {
  const db = getDb();
  const row = db.prepare('SELECT * FROM agencies WHERE oib = ?').get(oib);
  return mapAgency(row);
}

function findMembershipForUser(userId) {
  const db = getDb();
  const row = db
    .prepare(
      `
      SELECT
        am.agency_id,
        am.user_id,
        am.member_role,
        a.id,
        a.public_id,
        a.name,
        a.oib,
        a.contact_email,
        a.contact_person,
        a.legal_entity_type,
        a.verified_status,
        a.verified_at,
        a.created_at,
        a.updated_at
      FROM agency_members am
      JOIN agencies a ON a.id = am.agency_id
      WHERE am.user_id = ?
      LIMIT 1
    `
    )
    .get(userId);

  return mapMembership(row);
}

function create({ name, oib, contactEmail, contactPerson, legalEntityType }) {
  const db = getDb();
  const publicId = generateAgencyPublicId();
  const result = db
    .prepare(
      `
      INSERT INTO agencies (
        public_id,
        name,
        oib,
        contact_email,
        contact_person,
        legal_entity_type,
        verified_status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `
    )
    .run(
      publicId,
      name,
      oib,
      contactEmail,
      contactPerson,
      legalEntityType,
      AGENCY_VERIFICATION_STATUS.PENDING
    );

  return findById(result.lastInsertRowid);
}

function addMember({ agencyId, userId, memberRole = AGENCY_MEMBER_ROLES.OWNER }) {
  const db = getDb();
  db.prepare(
    `
    INSERT INTO agency_members (agency_id, user_id, member_role)
    VALUES (?, ?, ?)
  `
  ).run(agencyId, userId, memberRole);
}

module.exports = {
  mapAgency,
  mapMembership,
  findById,
  findByPublicId,
  findByOib,
  findMembershipForUser,
  create,
  addMember,
};
