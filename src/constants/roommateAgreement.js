const ROOMMATE_AGREEMENT_VERSION = '1.0.0';

const ROOMMATE_AGREEMENT_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
};

const ROOMMATE_AGREEMENT_STATUS_LABELS = {
  [ROOMMATE_AGREEMENT_STATUS.DRAFT]: 'Nacrt',
  [ROOMMATE_AGREEMENT_STATUS.ACTIVE]: 'Aktivan',
  [ROOMMATE_AGREEMENT_STATUS.ARCHIVED]: 'Arhiviran',
};

const DEFAULT_TITLE = 'Cimerski ugovor o zajedničkom stanovanju';

const DEFAULT_RULES =
  'Poštivati dogovorenu podjelu troškova, održavati red u zajedničkim prostorijama, tišina nakon 22h, goste unaprijed najaviti nositelju i cimerima.';

const TEMPLATE_SECTIONS = [
  {
    id: 'uvod',
    title: '1. Uvod',
    paragraphs: [
      'Ovim Cimerskim ugovorom stranke uređuju pravila zajedničkog stanovanja u stanu navedenom u ovom dokumentu.',
      'Sporazum je sklopljen između nositelja glavnog ugovora o najmu i cimera te ne zamjenjuje ugovor o najmu sa stanodavcem.',
    ],
  },
  {
    id: 'predmet',
    title: '2. Predmet',
    paragraphs: [
      'Predmet je zajedničko korištenje stana i poštivanje dogovorenih obveza među cimerima.',
    ],
  },
  {
    id: 'podjela',
    title: '3. Podjela troškova',
    paragraphs: [
      'Stranke se dogovaraju o podjeli najamnine, režija i ostalih troškova prema unosu u ovom ugovoru.',
    ],
  },
  {
    id: 'pravila',
    title: '4. Pravila stanovanja',
    paragraphs: [
      'Stranke se obvezuju poštivati dogovorena pravila o red u stanu, gostima, tišini i održavanju prostora.',
    ],
  },
  {
    id: 'trajanje',
    title: '5. Trajanje',
    paragraphs: [
      'Ugovor traje dok traje zajedničko stanovanje ili do dogovorenog datuma isteka, ovisno o unosu u ovom dokumentu.',
    ],
  },
  {
    id: 'raskid',
    title: '6. Raskid',
    paragraphs: [
      'Svaka stranka može raskinuti sporazum uz obavijest ostalim cimerima najmanje 15 dana unaprijed, osim ako nije drukčije dogovoreno.',
    ],
  },
];

module.exports = {
  ROOMMATE_AGREEMENT_VERSION,
  ROOMMATE_AGREEMENT_STATUS,
  ROOMMATE_AGREEMENT_STATUS_LABELS,
  DEFAULT_TITLE,
  DEFAULT_RULES,
  TEMPLATE_SECTIONS,
};
