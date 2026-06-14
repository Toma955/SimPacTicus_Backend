const express = require('express');
const contractTemplateController = require('../controllers/contractTemplate.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, contractTemplateController.listTemplates);
router.get('/:typeId', authenticate, contractTemplateController.getTemplate);
router.post('/:typeId/preview', authenticate, contractTemplateController.previewTemplate);
router.get('/:typeId/pdf', authenticate, contractTemplateController.getTemplatePdf);
router.post('/:typeId/pdf', authenticate, contractTemplateController.getTemplatePdf);

module.exports = router;
