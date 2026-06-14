const posudbaStanaRepository = require('../repositories/posudbaStana.repository');
const {
  DEFAULT_TITLE,
  DEFAULT_CONDITIONS,
  DEFAULT_UTILITIES,
  POSUDBA_STATUS,
} = require('../constants/posudbaStana');
const { ROLES } = require('../constants/roles');

function splitAgreements(agreements) {
  const active = agreements.find((item) => item.status === POSUDBA_STATUS.ACTIVE) || null;
  const archived = agreements.filter((item) => item.status === POSUDBA_STATUS.ARCHIVED);
  const drafts = agreements.filter((item) => item.status === POSUDBA_STATUS.DRAFT);

  return { active, archived, drafts };
}

function validatePayload(payload) {
  const propertyLabel = String(payload.propertyLabel || '').trim();
  if (!propertyLabel) {
    const error = new Error('Adresa ili naziv stana je obavezan.');
    error.status = 400;
    throw error;
  }

  const borrowerFullName = String(payload.borrowerFullName || '').trim();
  if (!borrowerFullName) {
    const error = new Error('Ime posudoprimca je obavezno.');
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

  return {
    propertyLabel,
    borrowerFullName,
    borrowerEmail: String(payload.borrowerEmail || '').trim(),
    purpose: String(payload.purpose || '').trim(),
    startsAt,
    endsAt,
    utilitiesNote: String(payload.utilitiesNote || DEFAULT_UTILITIES).trim(),
    conditions: String(payload.conditions || DEFAULT_CONDITIONS).trim(),
    notes: String(payload.notes || '').trim(),
  };
}

function getMineForUser(user, internalUserId) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    return { active: null, archived: [], drafts: [] };
  }

  return splitAgreements(posudbaStanaRepository.listForLandlord(internalUserId));
}

function createAgreement(user, internalUserId, body) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    const error = new Error('Posudbu stana može sklopiti samo vlasnik (posuditelj).');
    error.status = 403;
    throw error;
  }

  const payload = validatePayload(body);
  const title = String(body.title || DEFAULT_TITLE).trim() || DEFAULT_TITLE;
  const signedAt = new Date().toISOString();

  const existingActive = posudbaStanaRepository
    .listForLandlord(internalUserId)
    .find((item) => item.status === POSUDBA_STATUS.ACTIVE);

  if (existingActive) {
    const error = new Error('Već postoji aktivna posudba stana. Arhiviraj je prije nove.');
    error.status = 409;
    throw error;
  }

  return posudbaStanaRepository.create({
    landlordId: internalUserId,
    objectId: body.objectId || null,
    title,
    payload,
    status: POSUDBA_STATUS.ACTIVE,
    signedAt,
  });
}

function getAgreementForUser(user, internalUserId, publicId) {
  const agreement = posudbaStanaRepository.findByPublicId(publicId);
  if (!agreement) {
    const error = new Error('Ugovor o posudbi stana nije pronađen.');
    error.status = 404;
    throw error;
  }

  if (user.role === ROLES.IZNAJMLJIVAC) {
    const row = posudbaStanaRepository.findRowByPublicId(publicId);
    if (row.landlord_id !== internalUserId) {
      const error = new Error('Nemaš pristup ovom ugovoru.');
      error.status = 403;
      throw error;
    }
  }

  return agreement;
}

module.exports = {
  getMineForUser,
  createAgreement,
  getAgreementForUser,
};
