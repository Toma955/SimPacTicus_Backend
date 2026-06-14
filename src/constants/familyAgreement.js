const FAMILY_AGREEMENT_VERSION = '1.0.0';

const FAMILY_MEMBER_ROLES = {
  RODITELJ: 'roditelj',
  SKRBNIK: 'skrbnik',
  DIJETE: 'dijete',
  CLAN: 'clan_obitelji',
};

const FAMILY_MEMBER_ROLE_LABELS = {
  [FAMILY_MEMBER_ROLES.RODITELJ]: 'Roditelj',
  [FAMILY_MEMBER_ROLES.SKRBNIK]: 'Skrbnik',
  [FAMILY_MEMBER_ROLES.DIJETE]: 'Dijete',
  [FAMILY_MEMBER_ROLES.CLAN]: 'Član obitelji',
};

const FAMILY_AGREEMENT_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
};

const FAMILY_AGREEMENT_STATUS_LABELS = {
  [FAMILY_AGREEMENT_STATUS.DRAFT]: 'Nacrt',
  [FAMILY_AGREEMENT_STATUS.ACTIVE]: 'Aktivan',
  [FAMILY_AGREEMENT_STATUS.ARCHIVED]: 'Arhiviran',
};

const DEFAULT_TITLE = 'Obiteljski ugovor o stanovanju (light)';

const LIGHT_TEMPLATE_SECTIONS = [
  {
    id: 'uvod',
    title: '1. Uvod',
    paragraphs: [
      'Ovim Obiteljskim ugovorom (light verzija) stranke uređuju osnovna pravila zajedničkog stanovanja unutar obitelji.',
      'Ovaj dokument nije puni ugovor o najmu u smislu zakonskih obveza iznajmljivanja — služi kao jasan, jednostavan sporazum o pravilima, doprinosu i zajedničkom korištenju stana.',
    ],
  },
  {
    id: 'predmet',
    title: '2. Predmet',
    paragraphs: [
      'Predmet je zajedničko stanovanje i korištenje stana navedenog u ovom ugovoru, u skladu s obiteljskim odnosima i dogovorenim pravilima.',
    ],
  },
  {
    id: 'doprinos',
    title: '3. Doprinos troškovima',
    paragraphs: [
      'Stranke se dogovaraju o doprinosu režijama i ostalim troškovima stanovanja prema unosu u ovom ugovoru.',
      'Ako doprinos nije naveden, stranke će ga dogovoriti pisano putem platforme prije početka zajedničkog stanovanja.',
    ],
  },
  {
    id: 'kucni_red',
    title: '4. Kućni red',
    paragraphs: [
      'Stranke se obvezuju poštivati dogovorena pravila zajedničkog prostora, tišine, gostiju i održavanja stana.',
    ],
  },
  {
    id: 'trajanje',
    title: '5. Trajanje',
    paragraphs: [
      'Ugovor stupa na snagu na dogovoreni datum i traje do isteka roka ili do pisane obavijesti o raskidu.',
    ],
  },
  {
    id: 'raskid',
    title: '6. Raskid (light)',
    paragraphs: [
      'Raskid je moguć uz obavijest druge stranke i poštivanje dogovorenog otkaznog roka od najmanje 15 dana, osim ako nije drukčije navedeno.',
      'Raskid ne utječe na eventualni puni ugovor o najmu ako postoji između stranaka.',
    ],
  },
];

const DEFAULT_HOUSE_RULES =
  'Zajednički prostori održavati urednima, poštivati noćni mir, goste unaprijed najaviti, troškove režija podmiriti dogovorenim rokom.';

module.exports = {
  FAMILY_AGREEMENT_VERSION,
  FAMILY_MEMBER_ROLES,
  FAMILY_MEMBER_ROLE_LABELS,
  FAMILY_AGREEMENT_STATUS,
  FAMILY_AGREEMENT_STATUS_LABELS,
  DEFAULT_TITLE,
  LIGHT_TEMPLATE_SECTIONS,
  DEFAULT_HOUSE_RULES,
};
