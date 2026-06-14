const roommateAgreementRepository = require('../repositories/roommateAgreement.repository');
const contractRepository = require('../repositories/contract.repository');
const {
  DEFAULT_TITLE,
  DEFAULT_RULES,
  ROOMMATE_AGREEMENT_STATUS,
} = require('../constants/roommateAgreement');
const { ROLES } = require('../constants/roles');

function splitAgreements(agreements) {
  const active = agreements.find((item) => item.status === ROOMMATE_AGREEMENT_STATUS.ACTIVE) || null;
  const archived = agreements.filter((item) => item.status === ROOMMATE_AGREEMENT_STATUS.ARCHIVED);
  const drafts = agreements.filter((item) => item.status === ROOMMATE_AGREEMENT_STATUS.DRAFT);

  return { active, archived, drafts };
}

function getActiveHolderContract(internalUserId) {
  const contracts = contractRepository.findForTenant(internalUserId);
  const active = contracts.find((contract) => contract.status === 'active' && contract.isHolder);
  return active || null;
}

function normalizeParticipants(participants, holderName) {
  const normalized = (Array.isArray(participants) ? participants : [])
    .map((participant) => ({
      fullName: String(participant.fullName || '').trim(),
      isHolder: !!participant.isHolder,
      sharePercent:
        participant.sharePercent === '' || participant.sharePercent == null
          ? null
          : Number(participant.sharePercent),
    }))
    .filter((participant) => participant.fullName);

  const hasHolder = normalized.some((participant) => participant.isHolder);
  if (!hasHolder && holderName) {
    normalized.unshift({ fullName: holderName, isHolder: true, sharePercent: null });
  }

  const roommates = normalized.filter((participant) => !participant.isHolder);
  if (roommates.length < 1) {
    const error = new Error('Dodaj najmanje jednog cimera u ugovor.');
    error.status = 400;
    throw error;
  }

  return normalized.map((participant) => {
    if (participant.sharePercent != null && (Number.isNaN(participant.sharePercent) || participant.sharePercent < 0)) {
      const error = new Error('Postotak udjela mora biti pozitivan broj.');
      error.status = 400;
      throw error;
    }
    return participant;
  });
}

function validatePayload(payload, holderName) {
  const objectName = String(payload.objectName || '').trim();
  if (!objectName) {
    const error = new Error('Naziv stana je obavezan.');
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
  const participants = normalizeParticipants(payload.participants, holderName);
  const rentSplit = String(payload.rentSplit || '').trim();

  return {
    objectName,
    startsAt,
    endsAt,
    rentSplit,
    rulesSummary: String(payload.rulesSummary || DEFAULT_RULES).trim(),
    participants,
    notes: String(payload.notes || '').trim(),
  };
}

function getMineForUser(user, internalUserId) {
  if (user.role !== ROLES.KORISNIK) {
    return { active: null, archived: [], drafts: [] };
  }

  return splitAgreements(roommateAgreementRepository.listForHolder(internalUserId));
}

function createAgreement(user, internalUserId, body) {
  if (user.role !== ROLES.KORISNIK) {
    const error = new Error('Cimerski ugovor može sklopiti samo korisnik (stanojmoprimac).');
    error.status = 403;
    throw error;
  }

  const activeContract = getActiveHolderContract(internalUserId);
  if (!activeContract) {
    const error = new Error(
      'Potreban je aktivan ugovor o najmu i status nositelja kako bi se sklopio cimerski ugovor.'
    );
    error.status = 400;
    throw error;
  }

  const existingActive = roommateAgreementRepository
    .listForHolder(internalUserId)
    .find((item) => item.status === ROOMMATE_AGREEMENT_STATUS.ACTIVE);

  if (existingActive) {
    const error = new Error('Već postoji aktivan cimerski ugovor. Arhiviraj ga prije novog.');
    error.status = 409;
    throw error;
  }

  const contractRow = contractRepository.findRowByPublicId(activeContract.id);
  const payload = validatePayload(
    {
      ...body,
      objectName: body.objectName || activeContract.objectName,
      startsAt: body.startsAt || activeContract.startsAt,
    },
    user.fullName
  );

  const title = String(body.title || DEFAULT_TITLE).trim() || DEFAULT_TITLE;
  const signedAt = new Date().toISOString();

  return roommateAgreementRepository.create({
    holderId: internalUserId,
    contractId: contractRow.id,
    title,
    payload,
    status: ROOMMATE_AGREEMENT_STATUS.ACTIVE,
    signedAt,
  });
}

function getAgreementForUser(user, internalUserId, publicId) {
  const agreement = roommateAgreementRepository.findByPublicId(publicId);
  if (!agreement) {
    const error = new Error('Cimerski ugovor nije pronađen.');
    error.status = 404;
    throw error;
  }

  if (user.role === ROLES.KORISNIK) {
    const row = roommateAgreementRepository.findRowByPublicId(publicId);
    if (row.holder_id !== internalUserId) {
      const error = new Error('Nemaš pristup ovom ugovoru.');
      error.status = 403;
      throw error;
    }
  }

  return agreement;
}

module.exports = {
  getActiveHolderContract,
  getMineForUser,
  createAgreement,
  getAgreementForUser,
};
