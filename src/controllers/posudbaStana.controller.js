const posudbaStanaService = require('../services/posudbaStana.service');
const posudbaStanaPdfService = require('../services/posudbaStanaPdf.service');
const userRepository = require('../repositories/user.repository');

function getMine(req, res, next) {
  try {
    const data = posudbaStanaService.getMineForUser(req.user, req.internalUserId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

function create(req, res, next) {
  try {
    const agreement = posudbaStanaService.createAgreement(req.user, req.internalUserId, req.body);
    res.status(201).json({ agreement });
  } catch (err) {
    next(err);
  }
}

async function getPdf(req, res, next) {
  try {
    const agreement = posudbaStanaService.getAgreementForUser(
      req.user,
      req.internalUserId,
      req.params.publicId
    );
    const landlord = userRepository.findById(req.internalUserId);
    const pdfBuffer = await posudbaStanaPdfService.buildPosudbaStanaPdf({
      agreement,
      landlord: userRepository.toPublicUser(landlord),
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="posudba-stana-${agreement.id}.pdf"`);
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
