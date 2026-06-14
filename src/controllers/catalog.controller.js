const catalogService = require('../services/catalog.service');
const agencyService = require('../services/agency.service');
const { ROLES } = require('../constants/roles');

function getLegalEntityTypes(req, res) {
  res.json(catalogService.getLegalEntityTypes());
}

function getRegisterOptions(req, res) {
  res.json(catalogService.getRegisterOptions());
}

function getContractTypes(req, res) {
  const role = req.user?.role || null;
  res.json(catalogService.getContractTypes(role));
}

function getDocumentTabs(req, res) {
  res.json(catalogService.getDocumentTabs());
}

function getAgencyMeta(req, res) {
  res.json(catalogService.getAgencyMeta());
}

function getMyAgency(req, res, next) {
  try {
    if (req.user.role !== ROLES.AGENT) {
      const error = new Error('Samo poslovni korisnici imaju pristup podacima pravne osobe.');
      error.status = 403;
      throw error;
    }

    const agency = agencyService.getMembershipForUser(req.internalUserId);
    if (!agency) {
      const error = new Error('Pravna osoba nije pronađena.');
      error.status = 404;
      throw error;
    }

    res.json({ agency });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getLegalEntityTypes,
  getRegisterOptions,
  getContractTypes,
  getDocumentTabs,
  getAgencyMeta,
  getMyAgency,
};
