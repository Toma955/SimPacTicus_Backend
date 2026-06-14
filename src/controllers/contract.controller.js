const contractService = require('../services/contract.service');

function getMine(req, res, next) {
  try {
    const user = { id: req.internalUserId, role: req.user.role };
    const data = contractService.getMyContracts(user);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

function getQuestionnaire(req, res, next) {
  try {
    res.json(contractService.getQuestionnaire());
  } catch (err) {
    next(err);
  }
}

function createDraft(req, res, next) {
  try {
    const contract = contractService.createDraft(req.user, req.internalUserId, req.body);
    res.status(201).json({ contract });
  } catch (err) {
    next(err);
  }
}

function getDraft(req, res, next) {
  try {
    const contract = contractService.getDraft(req.user, req.internalUserId, req.params.publicId);
    res.json({ contract });
  } catch (err) {
    next(err);
  }
}

function updateDraft(req, res, next) {
  try {
    const contract = contractService.updateDraft(
      req.user,
      req.internalUserId,
      req.params.publicId,
      req.body
    );
    res.json({ contract });
  } catch (err) {
    next(err);
  }
}

function finalizeDraft(req, res, next) {
  try {
    const contract = contractService.finalizeDraft(
      req.user,
      req.internalUserId,
      req.params.publicId,
      req.body
    );
    res.json({ contract });
  } catch (err) {
    next(err);
  }
}

function preview(req, res, next) {
  try {
    const previewData = contractService.previewDraft(req.user, req.internalUserId, req.body);
    res.json(previewData);
  } catch (err) {
    next(err);
  }
}

function getDocumentPackage(req, res, next) {
  try {
    const data = contractService.getDocumentPackage(
      req.user,
      req.internalUserId,
      req.params.publicId
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMine,
  getQuestionnaire,
  createDraft,
  getDraft,
  updateDraft,
  finalizeDraft,
  preview,
  getDocumentPackage,
};
