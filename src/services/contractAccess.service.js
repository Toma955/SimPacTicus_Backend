const crypto = require('crypto');
const { ROLES } = require('../constants/roles');
const { CONTRACT_CREATION_PILOT } = require('../constants/contractWizard');
const {
  OWNERSHIP_CHECK,
  OWNERSHIP_CHECK_LABELS,
  ATTESTATION_DECLARATIONS,
  CHECK_STATUS,
  CONTRACT_ACCESS_FEE_EUR,
  CONTRACT_ACCESS_PAYMENT_PILOT,
  CONTRACT_ACCESS_REQUIRED,
  AUTHORIZATION_TYPE,
  PAYMENT_PROVIDERS,
} = require('../constants/contractAccess');
const contractAccessRepository = require('../repositories/contractAccess.repository');
const objectRepository = require('../repositories/object.repository');
const userRepository = require('../repositories/user.repository');

const VALID_PROVIDERS = new Set(PAYMENT_PROVIDERS.map((p) => p.id));
const REQUIRED_ATTESTATION_KEYS = ATTESTATION_DECLARATIONS.map((d) => d.key);

function assertLandlord(user) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    const error = new Error('Samo iznajmljivač može pokrenuti pripremu ugovora.');
    error.status = 403;
    throw error;
  }
}

function resolveObject(objectPublicId, landlordInternalId) {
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
  return objectRow;
}

function validateConditionSnapshot(snapshot) {
  if (!snapshot?.stanConditionNote?.trim() && !snapshot?.generalNote?.trim()) {
    return 'Unesi opću napomenu o stanju stana.';
  }

  const meters = snapshot.meterReadings || [];
  const hasReading = meters.some((m) => String(m.reading ?? '').trim() !== '');
  if (meters.length > 0 && !hasReading) {
    return 'Unesi stanje barem jednog brojila.';
  }

  return null;
}

function validateAttestation(declarations) {
  if (!declarations || typeof declarations !== 'object') {
    return 'Potrebno je potvrditi sve izjave.';
  }
  for (const key of REQUIRED_ATTESTATION_KEYS) {
    if (!declarations[key]) {
      return 'Potrebno je potvrditi sve izjave jamstva vlasnika.';
    }
  }
  return null;
}

function runOwnershipChecks(objectRow, landlordUserRow, { authorizationType } = {}) {
  const checks = [];

  checks.push({
    id: OWNERSHIP_CHECK.OBJECT_OWNERSHIP,
    label: OWNERSHIP_CHECK_LABELS[OWNERSHIP_CHECK.OBJECT_OWNERSHIP],
    status: objectRow.owner_id === landlordUserRow.id ? CHECK_STATUS.PASSED : CHECK_STATUS.FAILED,
    detail:
      objectRow.owner_id === landlordUserRow.id
        ? 'Vlasnik objekta podudara se s prijavljenim korisnikom.'
        : 'Objekt nije registriran na ovog korisnika.',
  });

  const activeContracts = contractAccessRepository.countActiveContractsForObject(objectRow.id);
  checks.push({
    id: OWNERSHIP_CHECK.NOT_ACTIVE_RENTAL,
    label: OWNERSHIP_CHECK_LABELS[OWNERSHIP_CHECK.NOT_ACTIVE_RENTAL],
    status: activeContracts === 0 ? CHECK_STATUS.PASSED : CHECK_STATUS.FAILED,
    detail:
      activeContracts === 0
        ? 'Nema aktivnog ili pending ugovora na ovom stanu.'
        : `Pronađeno ${activeContracts} aktivnih/pending ugovora.`,
  });

  checks.push({
    id: OWNERSHIP_CHECK.OWNER_ENABLED,
    label: OWNERSHIP_CHECK_LABELS[OWNERSHIP_CHECK.OWNER_ENABLED],
    status: CHECK_STATUS.PASSED,
    detail: 'Korisnički račun je aktivan i omogućen.',
  });

  const hasIdentity = !!landlordUserRow.identity_verified;
  const hasPowerOfAttorney = authorizationType === AUTHORIZATION_TYPE.POWER_OF_ATTORNEY;
  let authorized = hasIdentity || hasPowerOfAttorney;
  if (CONTRACT_CREATION_PILOT && !authorized) authorized = true;

  checks.push({
    id: OWNERSHIP_CHECK.OWNER_AUTHORIZED,
    label: OWNERSHIP_CHECK_LABELS[OWNERSHIP_CHECK.OWNER_AUTHORIZED],
    status: authorized ? CHECK_STATUS.PASSED : CHECK_STATUS.FAILED,
    detail: hasIdentity
      ? 'Identitet vlasnika je verificiran.'
      : hasPowerOfAttorney
        ? 'Djelujete kao opunomoćenik.'
        : 'Potrebna je verifikacija identiteta ili punomoć.',
  });

  if (!CONTRACT_CREATION_PILOT && objectRow.verification_status !== 'approved') {
    checks.push({
      id: 'object_platform_verified',
      label: 'Stan je verificiran na platformi',
      status: CHECK_STATUS.FAILED,
      detail: 'Stan mora proći verifikaciju objekta.',
    });
  }

  return checks;
}

function startSession(user, internalUserId, { objectPublicId }) {
  assertLandlord(user);
  const objectRow = resolveObject(objectPublicId, internalUserId);

  const existing = contractAccessRepository.findActiveReadyForObject(
    internalUserId,
    objectRow.id
  );
  if (existing) {
    return { session: existing, reused: true };
  }

  const session = contractAccessRepository.createSession({
    landlordId: internalUserId,
    objectId: objectRow.id,
  });

  return { session, reused: false };
}

function saveCondition(user, internalUserId, sessionPublicId, conditionSnapshot) {
  assertLandlord(user);

  const validationError = validateConditionSnapshot(conditionSnapshot);
  if (validationError) {
    const error = new Error(validationError);
    error.status = 400;
    throw error;
  }

  const session = contractAccessRepository.findByPublicId(sessionPublicId);
  if (!session) {
    const error = new Error('Sesija nije pronađena.');
    error.status = 404;
    throw error;
  }

  resolveObject(session.objectPublicId, internalUserId);

  const updated = contractAccessRepository.saveConditionSnapshot(
    sessionPublicId,
    internalUserId,
    {
      ...conditionSnapshot,
      documentedAt: new Date().toISOString(),
    }
  );

  if (!updated) {
    const error = new Error('Sesija nije pronađena.');
    error.status = 404;
    throw error;
  }

  return updated;
}

function submitAttestation(user, internalUserId, sessionPublicId, {
  declarations,
  authorizationType,
  signerRole,
}) {
  assertLandlord(user);

  const attestationError = validateAttestation(declarations);
  if (attestationError) {
    const error = new Error(attestationError);
    error.status = 400;
    throw error;
  }

  const session = contractAccessRepository.findByPublicId(sessionPublicId);
  if (!session) {
    const error = new Error('Sesija nije pronađena.');
    error.status = 404;
    throw error;
  }

  if (!session.conditionCompletedAt) {
    const error = new Error('Prvo dovrši dokumentaciju stanja stana.');
    error.status = 400;
    throw error;
  }

  const objectRow = resolveObject(session.objectPublicId, internalUserId);
  const landlordRow = userRepository.findById(internalUserId);
  const ownershipChecks = runOwnershipChecks(objectRow, landlordRow, { authorizationType });

  const attestation = {
    declarations,
    signerRole: signerRole || 'vlasnik',
    authorizationType: authorizationType || AUTHORIZATION_TYPE.IDENTITY,
    signedAt: new Date().toISOString(),
    signerName: user.fullName,
    signerId: user.id,
  };

  const updated = contractAccessRepository.saveAttestation(sessionPublicId, internalUserId, {
    attestation,
    ownershipChecks,
    authorizationType,
  });

  if (!updated) {
    const error = new Error('Sesija nije pronađena.');
    error.status = 404;
    throw error;
  }

  return updated;
}

function confirmPayment(user, internalUserId, sessionPublicId, { provider }) {
  assertLandlord(user);

  if (!VALID_PROVIDERS.has(provider)) {
    const error = new Error('Nepodržan način plaćanja.');
    error.status = 400;
    throw error;
  }

  const session = contractAccessRepository.findByPublicId(sessionPublicId);
  if (!session) {
    const error = new Error('Sesija nije pronađena.');
    error.status = 404;
    throw error;
  }

  if (!session.attestationCompletedAt) {
    const error = new Error('Potrebno je potpisati jamstvo vlasnika prije plaćanja.');
    error.status = 400;
    throw error;
  }

  const allPassed = session.ownershipChecks.every((c) => c.status === CHECK_STATUS.PASSED);
  if (!allPassed) {
    const error = new Error('Provjera vlasništva nije prošla — plaćanje nije moguće.');
    error.status = 400;
    throw error;
  }

  const reference = `PAY-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

  if (CONTRACT_ACCESS_PAYMENT_PILOT) {
    return contractAccessRepository.completePayment(sessionPublicId, internalUserId, {
      provider,
      reference: `${reference}-PILOT`,
    });
  }

  const error = new Error('Integracija plaćanja u tijeku.');
  error.status = 501;
  throw error;
}

function getSession(user, internalUserId, sessionPublicId) {
  assertLandlord(user);
  const session = contractAccessRepository.findByPublicId(sessionPublicId);
  if (!session) {
    const error = new Error('Sesija nije pronađena.');
    error.status = 404;
    throw error;
  }
  return session;
}

function assertReadySession(internalUserId, objectPublicId, accessSessionId) {
  if (!CONTRACT_ACCESS_REQUIRED) return null;

  if (!accessSessionId) {
    const error = new Error('Potrebna je pripremna sesija prije kreiranja ugovora.');
    error.status = 402;
    throw error;
  }

  const session = contractAccessRepository.findByPublicId(accessSessionId);
  if (!session || session.objectPublicId !== objectPublicId) {
    const error = new Error('Sesija pripreme nije valjana.');
    error.status = 400;
    throw error;
  }

  if (!session.canProceedToContract) {
    const error = new Error('Sesija nije spremna — dovrši sve korake pripreme.');
    error.status = 402;
    throw error;
  }

  contractAccessRepository.markUsed(accessSessionId, internalUserId);
  return session;
}

function getConfig() {
  return {
    feeEur: CONTRACT_ACCESS_FEE_EUR,
    paymentPilot: CONTRACT_ACCESS_PAYMENT_PILOT,
    providers: PAYMENT_PROVIDERS,
    authorizationTypes: AUTHORIZATION_TYPE,
    attestationDeclarations: ATTESTATION_DECLARATIONS,
  };
}

module.exports = {
  startSession,
  saveCondition,
  submitAttestation,
  confirmPayment,
  getSession,
  assertReadySession,
  getConfig,
  validateConditionSnapshot,
};
