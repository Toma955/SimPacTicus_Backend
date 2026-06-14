const { ROLES } = require('./roles');

const CONTRACT_TYPES = {
  PLATFORM: 'platform',
  NAJAM: 'najam',
  OBITELJSKI_LIGHT: 'obiteljski_light',
  POSUDBA_STANA: 'posudba_stana',
  CIMERSKI: 'cimerski',
};

const CONTRACT_TYPE_LABELS = {
  [CONTRACT_TYPES.PLATFORM]: 'Ugovor o korištenju platforme',
  [CONTRACT_TYPES.NAJAM]: 'Ugovor o najmu stambene nekretnine',
  [CONTRACT_TYPES.OBITELJSKI_LIGHT]: 'Obiteljski ugovor (light)',
  [CONTRACT_TYPES.POSUDBA_STANA]: 'Posudba stana (besplatno korištenje)',
  [CONTRACT_TYPES.CIMERSKI]: 'Cimerski ugovor',
};

const CONTRACT_TYPE_DESCRIPTIONS = {
  [CONTRACT_TYPES.PLATFORM]: 'Obavezni ugovor o korištenju platforme SimPacTicus.',
  [CONTRACT_TYPES.NAJAM]: 'Puni ugovor o najmu stambene nekretnine — radna verzija v0.1 (nacrt).',
  [CONTRACT_TYPES.OBITELJSKI_LIGHT]: 'Pojednostavljeni obiteljski ugovor bez najamnine.',
  [CONTRACT_TYPES.POSUDBA_STANA]: 'Besplatno korištenje stana — nije ugovor o najmu.',
  [CONTRACT_TYPES.CIMERSKI]: 'Sporazum cimera o podjeli troškova i pravilima stanovanja.',
};

const LANDLORD_CONTRACT_TYPES = [
  CONTRACT_TYPES.PLATFORM,
  CONTRACT_TYPES.OBITELJSKI_LIGHT,
  CONTRACT_TYPES.POSUDBA_STANA,
  CONTRACT_TYPES.NAJAM,
];

const TENANT_CONTRACT_TYPES = [
  CONTRACT_TYPES.PLATFORM,
  CONTRACT_TYPES.CIMERSKI,
  CONTRACT_TYPES.NAJAM,
];

const AGENT_CONTRACT_TYPES = [CONTRACT_TYPES.PLATFORM];

const CONTRACT_TYPES_BY_ROLE = {
  [ROLES.IZNAJMLJIVAC]: LANDLORD_CONTRACT_TYPES,
  [ROLES.KORISNIK]: TENANT_CONTRACT_TYPES,
  [ROLES.AGENT]: AGENT_CONTRACT_TYPES,
};

function getContractTypesForRole(role) {
  const ids = CONTRACT_TYPES_BY_ROLE[role] || [];
  return ids.map((id) => ({
    id,
    label: CONTRACT_TYPE_LABELS[id],
    description: CONTRACT_TYPE_DESCRIPTIONS[id],
  }));
}

function getAllContractTypes() {
  return Object.values(CONTRACT_TYPES).map((id) => ({
    id,
    label: CONTRACT_TYPE_LABELS[id],
    description: CONTRACT_TYPE_DESCRIPTIONS[id],
  }));
}

module.exports = {
  CONTRACT_TYPES,
  CONTRACT_TYPE_LABELS,
  CONTRACT_TYPE_DESCRIPTIONS,
  LANDLORD_CONTRACT_TYPES,
  TENANT_CONTRACT_TYPES,
  AGENT_CONTRACT_TYPES,
  CONTRACT_TYPES_BY_ROLE,
  getContractTypesForRole,
  getAllContractTypes,
};
