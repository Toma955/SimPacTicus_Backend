const { ROLES } = require('../constants/roles');
const {
  assembleClauses,
  groupClausesByArticle,
  getQuestionnairePayload,
  validateContractSection,
  CONTRACT_SECTION_COUNT,
  CONTRACT_CREATION_PILOT,
} = require('../constants/contractWizard');
const contractRepository = require('../repositories/contract.repository');
const objectRepository = require('../repositories/object.repository');
const contractAccessService = require('./contractAccess.service');
const { buildContractDocumentPackage } = require('../utils/contractDocumentBuilder');

const ACTIVE_STATUSES = ['active'];
const ARCHIVED_STATUSES = ['archived', 'terminated'];

function getMyContracts(user) {
  let contracts;

  if (user.role === ROLES.KORISNIK) {
    contracts = contractRepository.findForTenant(user.id);
  } else if (user.role === ROLES.IZNAJMLJIVAC) {
    contracts = contractRepository.findForLandlord(user.id);
  } else {
    contracts = [];
  }

  const active = contracts.find((c) => ACTIVE_STATUSES.includes(c.status)) || null;
  const archived = contracts.filter((c) => ARCHIVED_STATUSES.includes(c.status));

  return {
    active,
    archived,
    pending: contracts.filter(
      (c) => !ACTIVE_STATUSES.includes(c.status) && !ARCHIVED_STATUSES.includes(c.status)
    ),
  };
}

function getQuestionnaire() {
  return getQuestionnairePayload();
}

function assertLandlord(user) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    const error = new Error('Samo iznajmljivač može kreirati ugovor.');
    error.status = 403;
    throw error;
  }
}

function resolveVerifiedObject(objectPublicId, landlordInternalId) {
  const objectRow = objectRepository.findRowByPublicId(objectPublicId);
  if (!objectRow) {
    const error = new Error('Stan nije pronađen.');
    error.status = 404;
    throw error;
  }
  if (objectRow.owner_id !== landlordInternalId) {
    const error = new Error('Nemate pristup ovom stanu.');
    error.status = 403;
    throw error;
  }
  if (objectRow.verification_status !== 'approved' && !CONTRACT_CREATION_PILOT) {
    const error = new Error('Ugovor se može kreirati samo za verificirani stan.');
    error.status = 400;
    throw error;
  }
  return objectRow;
}

function createDraft(user, internalUserId, { objectPublicId, answers = {}, accessSessionId }) {
  assertLandlord(user);
  contractAccessService.assertReadySession(internalUserId, objectPublicId, accessSessionId);
  const objectRow = resolveVerifiedObject(objectPublicId, internalUserId);

  const clauses = assembleClauses(answers);
  const articles = groupClausesByArticle(clauses);

  const contract = contractRepository.createDraft({
    landlordId: internalUserId,
    objectId: objectRow.id,
    objectPublicId,
    details: { answers, clauses, articles },
  });

  contractRepository.saveQuestionnaireAnswers(
    contract.id,
    internalUserId,
    answers,
    internalUserId
  );

  return contract;
}

function updateDraft(user, internalUserId, publicId, { answers, objectPublicId }) {
  assertLandlord(user);
  const existing = contractRepository.findRowByPublicId(publicId);
  if (!existing || existing.landlord_id !== internalUserId) {
    const error = new Error('Ugovor nije pronađen.');
    error.status = 404;
    throw error;
  }
  if (existing.status !== 'draft') {
    const error = new Error('Samo nacrt ugovora se može uređivati.');
    error.status = 400;
    throw error;
  }

  const meta = { objectPublicId: objectPublicId || null };
  for (let i = 1; i < CONTRACT_SECTION_COUNT; i++) {
    const err = validateContractSection(i, answers, meta);
    if (err) {
      const error = new Error(err);
      error.status = 400;
      throw error;
    }
  }

  const clauses = assembleClauses(answers);
  const articles = groupClausesByArticle(clauses);

  contractRepository.saveQuestionnaireAnswers(
    publicId,
    internalUserId,
    answers,
    internalUserId
  );

  return contractRepository.updateDraftDetails(publicId, internalUserId, {
    answers,
    clauses,
    articles,
    objectPublicId: meta.objectPublicId,
  });
}

function saveDraft(user, internalUserId, publicId, { answers, objectPublicId }) {
  return updateDraft(user, internalUserId, publicId, { answers, objectPublicId });
}

function getDraft(user, internalUserId, publicId) {
  assertLandlord(user);
  const row = contractRepository.findRowByPublicId(publicId);
  if (!row || row.landlord_id !== internalUserId) {
    const error = new Error('Ugovor nije pronađen.');
    error.status = 404;
    throw error;
  }
  return contractRepository.findByPublicId(publicId);
}

function finalizeDraft(user, internalUserId, publicId, { answers, objectPublicId }) {
  assertLandlord(user);

  const meta = { objectPublicId };
  for (let i = 1; i < CONTRACT_SECTION_COUNT; i++) {
    const err = validateContractSection(i, answers, meta);
    if (err) {
      const error = new Error(err);
      error.status = 400;
      throw error;
    }
  }

  updateDraft(user, internalUserId, publicId, { answers, objectPublicId });

  const contractRow = contractRepository.findRowByPublicId(publicId);
  const contract = contractRepository.findByPublicId(publicId);
  const object = objectPublicId
    ? objectRepository.findByPublicId(objectPublicId)
    : null;
  const participants = contractRepository.findParticipants(contractRow.id);

  const documentPackage = buildContractDocumentPackage({
    contract,
    object,
    participants,
    formedAt: new Date().toISOString(),
  });

  contractRepository.saveDocumentPackage(publicId, internalUserId, documentPackage);

  const db = require('../db/init').getDb();
  db.prepare(`
    UPDATE contracts
    SET status = 'pending', updated_at = datetime('now')
    WHERE public_id = ?
  `).run(publicId);

  return contractRepository.findByPublicId(publicId);
}

function previewDraft(user, internalUserId, { answers, objectPublicId }) {
  assertLandlord(user);
  if (objectPublicId) {
    resolveVerifiedObject(objectPublicId, internalUserId);
  }

  const clauses = assembleClauses(answers);
  return {
    clauses,
    articles: groupClausesByArticle(clauses),
  };
}

function getDocumentPackage(user, internalUserId, publicId) {
  const row = contractRepository.findRowByPublicId(publicId);
  if (!row) {
    const error = new Error('Ugovor nije pronađen.');
    error.status = 404;
    throw error;
  }

  const contract = contractRepository.findByPublicId(publicId);
  const isLandlord = user.role === ROLES.IZNAJMLJIVAC && row.landlord_id === internalUserId;
  const isTenant = user.role === ROLES.KORISNIK
    && contractRepository.findParticipants(row.id).some((p) => p.id === user.id);

  if (!isLandlord && !isTenant) {
    const error = new Error('Nemate pristup dokumentu ugovora.');
    error.status = 403;
    throw error;
  }

  if (contract.documentPackage) {
    return { document: contract.documentPackage };
  }

  const objectPublicId = contract.objectPublicId;
  const object = objectPublicId ? objectRepository.findByPublicId(objectPublicId) : null;
  const participants = contractRepository.findParticipants(row.id);

  const documentPackage = buildContractDocumentPackage({
    contract,
    object,
    participants,
    formedAt: contract.documentGeneratedAt || new Date().toISOString(),
  });

  return { document: documentPackage, preview: true };
}

module.exports = {
  getMyContracts,
  getQuestionnaire,
  createDraft,
  updateDraft,
  saveDraft,
  finalizeDraft,
  previewDraft,
  getDraft,
  getDocumentPackage,
};
