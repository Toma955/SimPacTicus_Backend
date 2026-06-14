const express = require('express');
const mediaController = require('../controllers/media.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/upload',
  authenticate,
  mediaController.uploadObjectFile,
  mediaController.createUpload
);

module.exports = router;
