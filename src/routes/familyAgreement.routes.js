const express = require('express');
const { authenticate } = require('../middleware/auth');
const familyAgreementController = require('../controllers/familyAgreement.controller');

const router = express.Router();

router.get('/mine', authenticate, familyAgreementController.getMine);
router.post('/', authenticate, familyAgreementController.create);
router.get('/:publicId/pdf', authenticate, familyAgreementController.getPdf);

module.exports = router;
