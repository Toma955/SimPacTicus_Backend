const contractAccessService = require('../services/contractAccess.service');

function getConfig(req, res, next) {
  try {
    res.json(contractAccessService.getConfig());
  } catch (err) {
    next(err);
  }
}

function startSession(req, res, next) {
  try {
    const result = contractAccessService.startSession(req.user, req.internalUserId, req.body);
    res.status(result.reused ? 200 : 201).json(result);
  } catch (err) {
    next(err);
  }
}

function saveCondition(req, res, next) {
  try {
    const session = contractAccessService.saveCondition(
      req.user,
      req.internalUserId,
      req.params.publicId,
      req.body.conditionSnapshot
    );
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

function submitAttestation(req, res, next) {
  try {
    const session = contractAccessService.submitAttestation(
      req.user,
      req.internalUserId,
      req.params.publicId,
      req.body
    );
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

function confirmPayment(req, res, next) {
  try {
    const session = contractAccessService.confirmPayment(
      req.user,
      req.internalUserId,
      req.params.publicId,
      req.body
    );
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

function getSession(req, res, next) {
  try {
    const session = contractAccessService.getSession(
      req.user,
      req.internalUserId,
      req.params.publicId
    );
    res.json({ session });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getConfig,
  startSession,
  saveCondition,
  submitAttestation,
  confirmPayment,
  getSession,
};
