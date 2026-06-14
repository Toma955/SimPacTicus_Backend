const express = require('express');
const objectController = require('../controllers/object.controller');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/mine', authenticate, objectController.listMine);
router.post('/', authenticate, objectController.create);
router.get('/:publicId', authenticate, objectController.getOne);
router.delete('/:publicId', authenticate, objectController.remove);

module.exports = router;
