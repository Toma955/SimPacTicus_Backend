const familyAgreementService = require('../services/familyAgreement.service');
const familyAgreementPdfService = require('../services/familyAgreementPdf.service');
const userRepository = require('../repositories/user.repository');

function getMine(req, res, next) {
  try {
    const data = familyAgreementService.getMineForUser(req.user, req.internalUserId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

function create(req, res, next) {
  try {
    const agreement = familyAgreementService.createAgreement(req.user, req.internalUserId, req.body);
    res.status(201).json({ agreement });
  } catch (err) {
    next(err);
  }
}

async function getPdf(req, res, next) {
  try {
    const agreement = familyAgreementService.getAgreementForUser(
      req.user,
      req.internalUserId,
      req.params.publicId
    );
    const landlord = userRepository.findById(req.internalUserId);
    const pdfBuffer = await familyAgreementPdfService.buildFamilyAgreementPdf({
      agreement,
      landlord: userRepository.toPublicUser(landlord),
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="obiteljski-ugovor-${agreement.id}.pdf"`);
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
