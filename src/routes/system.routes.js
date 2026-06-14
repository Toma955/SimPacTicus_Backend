const express = require('express');
const systemController = require('../controllers/system.controller');
const { authenticate, requirePermission } = require('../middleware/auth');
const { PERMISSIONS } = require('../constants/permissions');

const router = express.Router();

router.get('/roles', authenticate, systemController.listRoles);
router.get(
  '/architecture',
  authenticate,
  requirePermission(PERMISSIONS.SYSTEM_ADMIN, PERMISSIONS.SYSTEM_MONITOR),
  systemController.getArchitecture
);

module.exports = router;
