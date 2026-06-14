const { ALL_ROLES, ROLE_META } = require('../../constants/roles');
const { PERMISSIONS, ROLE_PERMISSIONS } = require('../../constants/permissions');

const PERMISSION_LABELS = {
  [PERMISSIONS.USERS_READ]: { label: 'Pregled korisnika', module: 'account' },
  [PERMISSIONS.USERS_VERIFY_IDENTITY]: { label: 'Verifikacija identiteta', module: 'account' },
  [PERMISSIONS.USERS_MANAGE]: { label: 'Upravljanje korisnicima', module: 'account' },
  [PERMISSIONS.OBJECTS_CREATE]: { label: 'Kreiranje objekata', module: 'objects' },
  [PERMISSIONS.OBJECTS_READ]: { label: 'Pregled objekata', module: 'objects' },
  [PERMISSIONS.OBJECTS_VERIFY]: { label: 'Verifikacija objekata', module: 'objects' },
  [PERMISSIONS.OBJECTS_MANAGE]: { label: 'Upravljanje objektima', module: 'objects' },
  [PERMISSIONS.CONTRACTS_CREATE]: { label: 'Kreiranje ugovora', module: 'contracts' },
  [PERMISSIONS.CONTRACTS_READ]: { label: 'Pregled ugovora', module: 'contracts' },
  [PERMISSIONS.CONTRACTS_LEGAL_REVIEW]: { label: 'Pravni pregled ugovora', module: 'contracts' },
  [PERMISSIONS.CONTRACTS_MANAGE]: { label: 'Upravljanje ugovorima', module: 'contracts' },
  [PERMISSIONS.PAYMENTS_READ]: { label: 'Pregled plaćanja', module: 'finance' },
  [PERMISSIONS.PAYMENTS_MANAGE]: { label: 'Upravljanje plaćanjima', module: 'finance' },
  [PERMISSIONS.ESCROW_READ]: { label: 'Pregled escrow stanja', module: 'finance' },
  [PERMISSIONS.ESCROW_MANAGE]: { label: 'Upravljanje escrow', module: 'finance' },
  [PERMISSIONS.SUPPORT_TICKETS]: { label: 'Support ticketi', module: 'support' },
  [PERMISSIONS.SUPPORT_ACCOUNT_LIMITED]: { label: 'Ograničen pregled accounta', module: 'support' },
  [PERMISSIONS.DISPUTES_MEDIATE]: { label: 'Medijacija sporova', module: 'disputes' },
  [PERMISSIONS.DISPUTES_ESCALATE]: { label: 'Eskalacija sporova', module: 'disputes' },
  [PERMISSIONS.COMPLIANCE_REVIEW]: { label: 'Compliance pregled', module: 'compliance' },
  [PERMISSIONS.COMPLIANCE_REPORT]: { label: 'Compliance izvještaji', module: 'compliance' },
  [PERMISSIONS.PARTNERS_MANAGE]: { label: 'Upravljanje partnerima', module: 'partners' },
  [PERMISSIONS.MARKETING_CONTENT]: { label: 'Marketing sadržaj', module: 'marketing' },
  [PERMISSIONS.SYSTEM_MONITOR]: { label: 'Monitoring sustava', module: 'system' },
  [PERMISSIONS.SYSTEM_DEPLOY]: { label: 'Deploy sustava', module: 'system' },
  [PERMISSIONS.SYSTEM_ADMIN]: { label: 'Admin pristup', module: 'system' },
  [PERMISSIONS.MEDIA_UPLOAD]: { label: 'Upload medija', module: 'media' },
  [PERMISSIONS.MEDIA_READ]: { label: 'Pregled medija', module: 'media' },
  [PERMISSIONS.MESSAGES_SEND]: { label: 'Slanje poruka', module: 'communication' },
  [PERMISSIONS.MESSAGES_READ]: { label: 'Pregled poruka', module: 'communication' },
  [PERMISSIONS.CALLS_LOG]: { label: 'Log poziva', module: 'communication' },
};

function seedRolesAndPermissions(db) {
  const insertRole = db.prepare(`
    INSERT OR IGNORE INTO roles (key, label, category, description)
    VALUES (@key, @label, @category, @description)
  `);

  const insertPerm = db.prepare(`
    INSERT OR IGNORE INTO permissions (key, label, module)
    VALUES (@key, @label, @module)
  `);

  const insertRolePerm = db.prepare(`
    INSERT OR IGNORE INTO role_permissions (role_key, permission_key)
    VALUES (?, ?)
  `);

  const tx = db.transaction(() => {
    for (const roleKey of ALL_ROLES) {
      const meta = ROLE_META[roleKey];
      if (!meta) continue;
      insertRole.run({
        key: roleKey,
        label: meta.label,
        category: meta.category,
        description: meta.description,
      });
    }

    for (const [permKey, meta] of Object.entries(PERMISSION_LABELS)) {
      insertPerm.run({ key: permKey, label: meta.label, module: meta.module });
    }

    for (const [roleKey, perms] of Object.entries(ROLE_PERMISSIONS)) {
      for (const perm of perms) {
        insertRolePerm.run(roleKey, perm);
      }
    }
  });

  tx();
}

module.exports = { seedRolesAndPermissions };
