const { ROLES, ROLE_META } = require('../constants/roles');
const {
  LEGAL_ENTITY_GROUPS,
  LEGAL_ENTITY_CATEGORY_LABELS,
} = require('../constants/legalEntityTypes');
const {
  AGENCY_MEMBER_ROLE_LABELS,
  AGENCY_VERIFICATION_LABELS,
  AGENCY_MEMBER_ROLES,
  AGENCY_VERIFICATION_STATUS,
} = require('../constants/agencies');
const { getContractTypesForRole, getAllContractTypes } = require('../constants/contractTypes');
const { DOCUMENT_TABS } = require('../constants/documents');

const REGISTRATION_TYPES = {
  PRIVATE: 'private',
  BUSINESS: 'business',
};

const REGISTRATION_TYPE_OPTIONS = [
  {
    id: REGISTRATION_TYPES.PRIVATE,
    label: 'Privatni korisnik',
    description: 'Stanodavac ili stanojmoprimac — ugovor o najmu stana ili kuće.',
  },
  {
    id: REGISTRATION_TYPES.BUSINESS,
    label: 'Poslovni korisnik',
    description: 'Agencija ili tvrtka — portfelj klijenata, ugovori i komunikacija.',
  },
];

const GENDER_AT_BIRTH_OPTIONS = [
  { value: 'female', label: 'Ženski' },
  { value: 'male', label: 'Muški' },
];

const PRIVATE_REGISTER_ROLES = [ROLES.IZNAJMLJIVAC, ROLES.KORISNIK];

function getLegalEntityTypes() {
  return {
    groups: LEGAL_ENTITY_GROUPS,
    categoryLabels: LEGAL_ENTITY_CATEGORY_LABELS,
  };
}

function getRegisterOptions() {
  return {
    registrationTypes: REGISTRATION_TYPE_OPTIONS,
    privateRoles: PRIVATE_REGISTER_ROLES.map((role) => ({
      id: role,
      label: ROLE_META[role]?.label || role,
      description: ROLE_META[role]?.description || null,
    })),
    businessRole: {
      id: ROLES.AGENT,
      label: ROLE_META[ROLES.AGENT]?.label || ROLES.AGENT,
      description: ROLE_META[ROLES.AGENT]?.description || null,
    },
    genderOptions: GENDER_AT_BIRTH_OPTIONS,
    legalEntityTypes: getLegalEntityTypes(),
  };
}

function getContractTypes(role) {
  if (role) {
    return { contractTypes: getContractTypesForRole(role) };
  }
  return { contractTypes: getAllContractTypes() };
}

function getDocumentTabs() {
  return { tabs: DOCUMENT_TABS };
}

function getAgencyMeta() {
  return {
    memberRoles: Object.values(AGENCY_MEMBER_ROLES).map((id) => ({
      id,
      label: AGENCY_MEMBER_ROLE_LABELS[id] || id,
    })),
    verificationStatuses: Object.values(AGENCY_VERIFICATION_STATUS).map((id) => ({
      id,
      label: AGENCY_VERIFICATION_LABELS[id] || id,
    })),
  };
}

module.exports = {
  getLegalEntityTypes,
  getRegisterOptions,
  getContractTypes,
  getDocumentTabs,
  getAgencyMeta,
};
