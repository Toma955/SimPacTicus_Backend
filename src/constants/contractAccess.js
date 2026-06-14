/** Naknada za pristup mehanizmu sklapanja ugovora (EUR) */
const CONTRACT_ACCESS_FEE_EUR = 30;

/** Obavezno proći gate prije wizarda */
const CONTRACT_ACCESS_REQUIRED = true;

/** Pilot: sandbox plaćanje (bez stvarnog charge-a) */
const CONTRACT_ACCESS_PAYMENT_PILOT = true;

const OWNERSHIP_CHECK = {
  OBJECT_OWNERSHIP: 'object_ownership',
  NOT_ACTIVE_RENTAL: 'not_active_rental',
  OWNER_ENABLED: 'owner_enabled',
  OWNER_AUTHORIZED: 'owner_authorized',
};

const OWNERSHIP_CHECK_LABELS = {
  [OWNERSHIP_CHECK.OBJECT_OWNERSHIP]:
    'Stan je u vlasništvu registriranog korisnika (podudaranje vlasnika i objekta)',
  [OWNERSHIP_CHECK.NOT_ACTIVE_RENTAL]:
    'Stan nema aktivan ili pending ugovor o najmu na platformi',
  [OWNERSHIP_CHECK.OWNER_ENABLED]:
    'Vlasnik je omogućen za sklapanje ugovora na platformi',
  [OWNERSHIP_CHECK.OWNER_AUTHORIZED]:
    'Vlasnik je ovlašten sklopiti ugovor (verificirani identitet ili punomoć)',
};

/** Jamstvo vlasnika ili opunomoćenika — obavezne izjave */
const ATTESTATION_DECLARATIONS = [
  {
    key: 'correct_stan',
    label: 'Točan stan',
    text: 'Jamčim da je riječ o stanu odabranom u prethodnom koraku i da se podaci o adresi i katastru podudaraju.',
  },
  {
    key: 'legal_right',
    label: 'Pravo iznajmljivanja',
    text: 'Jamčim da imam zakonsko pravo iznajmljivati ovaj stan (vlasnik sam ili djelujem kao ovlašteni opunomoćenik).',
  },
  {
    key: 'truthful_data',
    label: 'Istinitost podataka',
    text: 'Jamčim da su svi podaci o stanu, brojilima, stanju prostorija i uređaja uneseni istinito i potpuno.',
  },
  {
    key: 'not_rented',
    label: 'Stan nije iznajmljen',
    text: 'Jamčim da stan trenutno nije iznajmljen niti postoji aktivan ugovor o najmu na ovom stanu.',
  },
];

const CHECK_STATUS = {
  PENDING: 'pending',
  PASSED: 'passed',
  FAILED: 'failed',
};

const SESSION_STATUS = {
  CONDITION_PENDING: 'condition_pending',
  ATTESTATION_PENDING: 'attestation_pending',
  OWNERSHIP_PENDING: 'ownership_pending',
  OWNERSHIP_APPROVED: 'ownership_approved',
  PAYMENT_PENDING: 'payment_pending',
  READY: 'ready',
  USED: 'used',
  EXPIRED: 'expired',
};

const PAYMENT_STATUS = {
  PENDING: 'pending',
  COMPLETED: 'completed',
  FAILED: 'failed',
};

const PAYMENT_PROVIDERS = [
  { id: 'google_pay', label: 'Google Pay', icon: 'google' },
  { id: 'apple_pay', label: 'Apple Pay', icon: 'apple' },
  { id: 'aircash', label: 'Aircash', icon: 'aircash' },
  { id: 'revolut', label: 'Revolut', icon: 'revolut' },
];

const AUTHORIZATION_TYPE = {
  IDENTITY: 'identity',
  POWER_OF_ATTORNEY: 'power_of_attorney',
};

const SESSION_TTL_HOURS = 24;

module.exports = {
  CONTRACT_ACCESS_FEE_EUR,
  CONTRACT_ACCESS_PAYMENT_PILOT,
  CONTRACT_ACCESS_REQUIRED,
  OWNERSHIP_CHECK,
  OWNERSHIP_CHECK_LABELS,
  ATTESTATION_DECLARATIONS,
  CHECK_STATUS,
  SESSION_STATUS,
  PAYMENT_STATUS,
  PAYMENT_PROVIDERS,
  AUTHORIZATION_TYPE,
  SESSION_TTL_HOURS,
};
