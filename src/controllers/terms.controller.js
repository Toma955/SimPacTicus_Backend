const termsService = require('../services/terms.service');
const termsPdfService = require('../services/termsPdf.service');
const authService = require('../services/auth.service');

function getCurrentTerms(req, res, next) {
  try {
    const terms = termsService.getCurrentTermsForRole(req.user.role);
    res.json({ terms });
  } catch (err) {
    next(err);
  }
}

function getTermsByAudience(req, res, next) {
  try {
    const terms = termsService.getTermsByAudience(req.params.audience);
    res.json({ terms });
  } catch (err) {
    next(err);
  }
}

function getMyTermsStatus(req, res, next) {
  try {
    const termsStatus = termsService.buildTermsStatus(req.internalUserId, req.user.role);
    const history = termsService.getMyTermsHistory(req.internalUserId);
    res.json({ termsStatus, history });
  } catch (err) {
    next(err);
  }
}

function acceptTerms(req, res, next) {
  try {
    const userAgent = req.headers['user-agent'] || null;
    const result = termsService.acceptTerms(
      req.user,
      req.internalUserId,
      req.body,
      userAgent
    );
    res.json({
      ...result,
      user: authService.getProfile(req.internalUserId),
    });
  } catch (err) {
    next(err);
  }
}

async function getTermsPdf(req, res, next) {
  try {
    const pdfBuffer = await termsPdfService.getTermsPdfForUser(req.user, req.internalUserId);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'inline; filename="ugovor-platforme.pdf"');
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCurrentTerms,
  getTermsByAudience,
  getMyTermsStatus,
  acceptTerms,
  getTermsPdf,
};
