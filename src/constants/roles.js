const ROLE_CATEGORIES = {
  SYSTEM: 'system',
  EXTERNAL: 'external',
  AGENCY: 'agency',
  INTERNAL: 'internal',
};

const ROLES = {
  ADMIN: 'admin',

  // Vanjski korisnici
  IZNAJMLJIVAC: 'iznajmljivac',
  KORISNIK: 'korisnik',

  // Agencija
  AGENT: 'agent',

  // Interni djelatnici (10 uloga)
  VERIFIKATOR_OBJEKATA: 'verifikator_objekata',
  VERIFIKATOR_IDENTITETA: 'verifikator_identiteta',
  PRAVNIK: 'pravnik',
  SUPPORT: 'support',
  MEDIATOR: 'mediator',
  COMPLIANCE: 'compliance',
  FINANCE: 'finance',
  PARTNER_MANAGER: 'partner_manager',
  MARKETING: 'marketing',
  DEVOPS: 'devops',
};

const ROLE_META = {
  [ROLES.ADMIN]: {
    label: 'Admin',
    category: ROLE_CATEGORIES.SYSTEM,
    description: 'Upravljanje platformom i svim modulima.',
  },
  [ROLES.IZNAJMLJIVAC]: {
    label: 'Iznajmljivač (stanodavac)',
    category: ROLE_CATEGORIES.EXTERNAL,
    description: 'Vlasnik objekta, nositelj ugovora s te strane.',
  },
  [ROLES.KORISNIK]: {
    label: 'Stanojmoprimac',
    category: ROLE_CATEGORIES.EXTERNAL,
    description: 'Najmoprimac; profil aktivan uz aktivni ugovor.',
  },
  [ROLES.AGENT]: {
    label: 'Agent (agencija)',
    category: ROLE_CATEGORIES.AGENCY,
    description: 'Agencija za nekretnine — napredne funkcije.',
  },
  [ROLES.VERIFIKATOR_OBJEKATA]: {
    label: 'Verifikator objekata',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Provjera dokumentacije i podataka o nekretninama.',
  },
  [ROLES.VERIFIKATOR_IDENTITETA]: {
    label: 'Verifikator identiteta',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Provjera OIB-a i identifikacijskih dokumenata.',
  },
  [ROLES.PRAVNIK]: {
    label: 'Pravnik',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Sadržaj upitnika i klauzula po kategorijama.',
  },
  [ROLES.SUPPORT]: {
    label: 'Korisnička podrška',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Ticketi i pomoć korisnicima (ograničen pristup).',
  },
  [ROLES.MEDIATOR]: {
    label: 'Spor / Mediator',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Rješavanje sporova oko jamčevine i sličnih nesuglasica.',
  },
  [ROLES.COMPLIANCE]: {
    label: 'Compliance / Risk',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'AML, sumnjive transakcije, regulatorni nadzor.',
  },
  [ROLES.FINANCE]: {
    label: 'Finance / Računovodstvo',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Pretplate, escrow, financijski izvještaji.',
  },
  [ROLES.PARTNER_MANAGER]: {
    label: 'Partner Manager',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Integracije s HEP, vodovod, osiguravajuća društva, majstori.',
  },
  [ROLES.MARKETING]: {
    label: 'Marketing / Content',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Landing, kampanje, sadržaj platforme.',
  },
  [ROLES.DEVOPS]: {
    label: 'Engineering / DevOps',
    category: ROLE_CATEGORIES.INTERNAL,
    description: 'Sustav, monitoring, deploy.',
  },
};

const ALL_ROLES = Object.values(ROLES);
const PUBLIC_REGISTER_ROLES = [ROLES.IZNAJMLJIVAC, ROLES.KORISNIK, ROLES.AGENT];
const INTERNAL_ROLES = ALL_ROLES.filter((r) => ROLE_META[r]?.category === ROLE_CATEGORIES.INTERNAL);
const EXTERNAL_ROLES = ALL_ROLES.filter((r) => ROLE_META[r]?.category === ROLE_CATEGORIES.EXTERNAL);

function getRoleMeta(role) {
  return ROLE_META[role] || null;
}

function getRoleCategory(role) {
  return ROLE_META[role]?.category || null;
}

module.exports = {
  ROLE_CATEGORIES,
  ROLES,
  ROLE_META,
  ALL_ROLES,
  PUBLIC_REGISTER_ROLES,
  INTERNAL_ROLES,
  EXTERNAL_ROLES,
  getRoleMeta,
  getRoleCategory,
};
