const { ROLE_CATEGORIES, ROLE_META } = require('../constants/roles');
const userRepository = require('../repositories/user.repository');
const permissionService = require('../services/permission.service');

function listRoles(req, res) {
  const roles = userRepository.listRoles().map((row) => ({
    key: row.key,
    label: row.label,
    category: row.category,
    description: row.description,
    permissions: permissionService.getUserPermissions(row.key),
  }));

  res.json({ roles });
}

function getArchitecture(req, res) {
  res.json({
    stores: {
      core: {
        driver: 'sqlite (MVP) → postgresql (produkcija)',
        scope: ['account', 'objekti', 'ugovori', 'plaćanja', 'verifikacije', 'sporovi', 'ticketi'],
      },
      media: {
        driver: 'local (MVP) → s3-compatible',
        scope: ['fotografije', 'video', 'dokumenti', 'snimke poziva'],
        note: 'Core DB drži samo referencu (storage_key, storage_url)',
      },
      communication: {
        driver: 'sqlite tablice (MVP) → postgres / mongodb (visok volumen)',
        scope: ['poruke', 'notifikacije', 'log poziva'],
      },
      cache: {
        driver: 'memory (MVP) → redis',
        scope: ['sesije', 'realtime', 'websocket'],
      },
      backup: {
        type: 'strategija (nije zasebna baza)',
        scope: ['core db snapshot', 's3 replika', 'postgres PITR'],
      },
    },
    roleCategories: ROLE_CATEGORIES,
    roleCount: Object.keys(ROLE_META).length,
  });
}

module.exports = { listRoles, getArchitecture };
