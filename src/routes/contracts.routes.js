const express = require('express');
const contractController = require('../controllers/contract.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/mine', authenticate, contractController.getMine);
router.get('/questionnaire', authenticate, contractController.getQuestionnaire);
router.post('/draft', authenticate, contractController.createDraft);
router.post('/preview', authenticate, contractController.preview);
router.get('/draft/:publicId', authenticate, contractController.getDraft);
router.patch('/draft/:publicId', authenticate, contractController.updateDraft);
router.post('/draft/:publicId/finalize', authenticate, contractController.finalizeDraft);
router.get('/:publicId/document-package', authenticate, contractController.getDocumentPackage);

module.exports = router;
