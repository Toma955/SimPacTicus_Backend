const roommateAgreementService = require('../services/roommateAgreement.service');
const roommateAgreementPdfService = require('../services/roommateAgreementPdf.service');
const userRepository = require('../repositories/user.repository');

function getMine(req, res, next) {
  try {
    const data = roommateAgreementService.getMineForUser(req.user, req.internalUserId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

function create(req, res, next) {
  try {
    const agreement = roommateAgreementService.createAgreement(req.user, req.internalUserId, req.body);
    res.status(201).json({ agreement });
  } catch (err) {
    next(err);
  }
}

async function getPdf(req, res, next) {
  try {
    const agreement = roommateAgreementService.getAgreementForUser(
      req.user,
      req.internalUserId,
      req.params.publicId
    );
    const holder = userRepository.findById(req.internalUserId);
    const pdfBuffer = await roommateAgreementPdfService.buildRoommateAgreementPdf({
      agreement,
      holder: userRepository.toPublicUser(holder),
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="cimerski-ugovor-${agreement.id}.pdf"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getMine,
  create,
  getPdf,
};
