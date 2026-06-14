const {
  getTermsForRole,
  getTermsDocument,
  getTermsAudienceForRole,
  roleRequiresTerms,
} = require('../constants/platformTerms');
const termsRepository = require('../repositories/terms.repository');

function buildTermsStatus(userId, role) {
  if (!roleRequiresTerms(role)) {
    return {
      required: false,
      accepted: true,
      pending: null,
      acceptance: null,
    };
  }

  const terms = getTermsForRole(role);
  if (!terms) {
    return {
      required: false,
      accepted: true,
      pending: null,
      acceptance: null,
    };
  }

  const acceptanceRow = termsRepository.findAcceptance(userId, terms.id, terms.version);
  const acceptance = termsRepository.mapAcceptance(acceptanceRow);

  if (acceptance) {
    return {
      required: true,
      accepted: true,
      pending: null,
      acceptance,
      document: {
        id: terms.id,
        version: terms.version,
        title: terms.title,
      },
    };
  }

  return {
    required: true,
    accepted: false,
    pending: {
      id: terms.id,
      version: terms.version,
      title: terms.title,
      subtitle: terms.subtitle,
    },
    acceptance: null,
  };
}

function attachTermsToUser(publicUser, internalUserId) {
  const termsStatus = buildTermsStatus(internalUserId, publicUser.role);
  return {
    ...publicUser,
    termsStatus,
  };
}

function getCurrentTermsForRole(role) {
  const terms = getTermsForRole(role);
  if (!terms) {
    const error = new Error('Uvjeti nisu definirani za ovu ulogu.');
    error.status = 404;
    throw error;
  }
  return terms;
}

function getTermsByAudience(audience) {
  const terms = getTermsDocument(audience);
  if (!terms) {
    const error = new Error('Uvjeti nisu pronađeni.');
    error.status = 404;
    throw error;
  }
  return terms;
}

function acceptTerms(user, internalUserId, { termsId, termsVersion }, userAgent) {
  const audience = getTermsAudienceForRole(user.role);
  if (!audience) {
    const error = new Error('Vaša uloga ne zahtijeva prihvaćanje uvjeta.');
    error.status = 400;
    throw error;
  }

  const current = getTermsForRole(user.role);
  if (termsId !== current.id || termsVersion !== current.version) {
    const error = new Error('Verzija uvjeta nije ažurna. Osvježite stranicu i pokušajte ponovo.');
    error.status = 409;
    throw error;
  }

  const acceptance = termsRepository.createAcceptance({
    userId: internalUserId,
    termsId,
    termsVersion,
    userAgent,
  });

  return {
    acceptance: termsRepository.mapAcceptance(acceptance),
    termsStatus: buildTermsStatus(internalUserId, user.role),
  };
}

function getMyTermsHistory(internalUserId) {
  return termsRepository.listAcceptancesForUser(internalUserId).map(termsRepository.mapAcceptance);
}

module.exports = {
  buildTermsStatus,
  attachTermsToUser,
  getCurrentTermsForRole,
  getTermsByAudience,
  acceptTerms,
  getMyTermsHistory,
};
