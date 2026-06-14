const express = require('express');
const { authenticate } = require('../middleware/auth');
const posudbaStanaController = require('../controllers/posudbaStana.controller');

const router = express.Router();

router.get('/mine', authenticate, posudbaStanaController.getMine);
router.post('/', authenticate, posudbaStanaController.create);
router.get('/:publicId/pdf', authenticate, posudbaStanaController.getPdf);

module.exports = router;
