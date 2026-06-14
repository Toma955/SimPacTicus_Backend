const { getPermissionsForRole, roleHasPermission } = require('../constants/permissions');
const { getRoleMeta, getRoleCategory } = require('../constants/roles');

function getUserPermissions(role) {
  return getPermissionsForRole(role);
}

function can(role, permission) {
  return roleHasPermission(role, permission);
}

module.exports = { getUserPermissions, can };
