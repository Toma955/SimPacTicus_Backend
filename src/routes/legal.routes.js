const express = require('express');
const termsController = require('../controllers/terms.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/terms/current', authenticate, termsController.getCurrentTerms);
router.get('/terms/pdf', authenticate, termsController.getTermsPdf);
router.get('/terms/status', authenticate, termsController.getMyTermsStatus);
router.post('/terms/accept', authenticate, termsController.acceptTerms);
router.get('/terms/:audience', termsController.getTermsByAudience);

module.exports = router;
