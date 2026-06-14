const express = require('express');
const contractAccessController = require('../controllers/contractAccess.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/config', authenticate, contractAccessController.getConfig);
router.post('/sessions', authenticate, contractAccessController.startSession);
router.get('/sessions/:publicId', authenticate, contractAccessController.getSession);
router.post('/sessions/:publicId/condition', authenticate, contractAccessController.saveCondition);
router.post('/sessions/:publicId/attestation', authenticate, contractAccessController.submitAttestation);
router.post('/sessions/:publicId/pay', authenticate, contractAccessController.confirmPayment);

module.exports = router;
