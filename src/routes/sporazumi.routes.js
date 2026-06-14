const express = require('express');
const { authenticate } = require('../middleware/auth');
const roommateAgreementController = require('../controllers/roommateAgreement.controller');

const router = express.Router();

router.get('/mine', authenticate, roommateAgreementController.getMine);
router.post('/', authenticate, roommateAgreementController.create);
router.get('/:publicId/pdf', authenticate, roommateAgreementController.getPdf);

module.exports = router;
