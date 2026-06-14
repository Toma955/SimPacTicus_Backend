const express = require('express');
const catalogController = require('../controllers/catalog.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/legal-entity-types', catalogController.getLegalEntityTypes);
router.get('/register-options', catalogController.getRegisterOptions);

router.get('/contract-types', authenticate, catalogController.getContractTypes);
router.get('/document-tabs', authenticate, catalogController.getDocumentTabs);
router.get('/agency-meta', authenticate, catalogController.getAgencyMeta);

module.exports = router;
