const familyAgreementRepository = require('../repositories/familyAgreement.repository');
const {
  DEFAULT_TITLE,
  DEFAULT_HOUSE_RULES,
  FAMILY_AGREEMENT_STATUS,
  FAMILY_MEMBER_ROLES,
  FAMILY_MEMBER_ROLE_LABELS,
} = require('../constants/familyAgreement');
const { ROLES } = require('../constants/roles');

const ALLOWED_MEMBER_ROLES = Object.values(FAMILY_MEMBER_ROLES);

function splitAgreements(agreements) {
  const active = agreements.find((item) => item.status === FAMILY_AGREEMENT_STATUS.ACTIVE) || null;
  const archived = agreements.filter((item) => item.status === FAMILY_AGREEMENT_STATUS.ARCHIVED);
  const drafts = agreements.filter((item) => item.status === FAMILY_AGREEMENT_STATUS.DRAFT);

  return { active, archived, drafts };
}

function normalizeMembers(members) {
  if (!Array.isArray(members) || members.length < 2) {
    const error = new Error('Unesi najmanje dvije osobe (npr. roditelj i dijete).');
    error.status = 400;
    throw error;
  }

  return members
    .map((member) => ({
      fullName: String(member.fullName || '').trim(),
      role: String(member.role || '').trim(),
    }))
    .filter((member) => member.fullName)
    .map((member) => {
      if (!ALLOWED_MEMBER_ROLES.includes(member.role)) {
        const error = new Error('Uloga člana obitelji nije ispravna.');
        error.status = 400;
        throw error;
      }
      return member;
    });
}

function validatePayload(payload) {
  const propertyLabel = String(payload.propertyLabel || '').trim();
  if (!propertyLabel) {
    const error = new Error('Adresa ili naziv stana je obavezan.');
    error.status = 400;
    throw error;
  }

  const startsAt = String(payload.startsAt || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startsAt)) {
    const error = new Error('Datum početka nije ispravan.');
    error.status = 400;
    throw error;
  }

  const endsAtRaw = String(payload.endsAt || '').trim();
  const endsAt = endsAtRaw && /^\d{4}-\d{2}-\d{2}$/.test(endsAtRaw) ? endsAtRaw : null;

  const members = normalizeMembers(payload.members);
  const monthlyContribution =
    payload.monthlyContribution === '' || payload.monthlyContribution == null
      ? null
      : Number(payload.monthlyContribution);

  if (monthlyContribution != null && (Number.isNaN(monthlyContribution) || monthlyContribution < 0)) {
    const error = new Error('Mjesečni doprinos mora biti pozitivan broj.');
    error.status = 400;
    throw error;
  }

  return {
    propertyLabel,
    startsAt,
    endsAt,
    monthlyContribution,
    houseRules: String(payload.houseRules || DEFAULT_HOUSE_RULES).trim(),
    members,
    notes: String(payload.notes || '').trim(),
  };
}

function getMineForUser(user, internalUserId) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    return { active: null, archived: [], drafts: [] };
  }

  return splitAgreements(familyAgreementRepository.listForLandlord(internalUserId));
}

function createAgreement(user, internalUserId, body) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    const error = new Error('Obiteljski ugovor može sklopiti samo vlasnik (domaćin).');
    error.status = 403;
    throw error;
  }

  const payload = validatePayload(body);
  const title = String(body.title || DEFAULT_TITLE).trim() || DEFAULT_TITLE;
  const signedAt = new Date().toISOString();

  const existingActive = familyAgreementRepository
    .listForLandlord(internalUserId)
    .find((item) => item.status === FAMILY_AGREEMENT_STATUS.ACTIVE);

  if (existingActive) {
    const error = new Error('Već postoji aktivan obiteljski ugovor. Arhiviraj ga prije novog.');
    error.status = 409;
    throw error;
  }

  const agreement = familyAgreementRepository.create({
    landlordId: internalUserId,
    objectId: body.objectId || null,
    title,
    payload,
    status: FAMILY_AGREEMENT_STATUS.ACTIVE,
    signedAt,
  });

  return agreement;
}

function getAgreementForUser(user, internalUserId, publicId) {
  const agreement = familyAgreementRepository.findByPublicId(publicId);
  if (!agreement) {
    const error = new Error('Obiteljski ugovor nije pronađen.');
    error.status = 404;
    throw error;
  }

  if (user.role === ROLES.IZNAJMLJIVAC) {
    const row = familyAgreementRepository.findRowByPublicId(publicId);
    if (row.landlord_id !== internalUserId) {
      const error = new Error('Nemaš pristup ovom ugovoru.');
      error.status = 403;
      throw error;
    }
  }

  return agreement;
}

module.exports = {
  FAMILY_MEMBER_ROLE_LABELS,
  getMineForUser,
  createAgreement,
  getAgreementForUser,
};
