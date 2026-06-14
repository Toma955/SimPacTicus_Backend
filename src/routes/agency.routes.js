const express = require('express');
const catalogController = require('../controllers/catalog.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/me', authenticate, catalogController.getMyAgency);

module.exports = router;
