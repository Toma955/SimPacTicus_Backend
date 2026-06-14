const POSUDBA_STANA_VERSION = '1.0.0';

const POSUDBA_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  ARCHIVED: 'archived',
};

const POSUDBA_STATUS_LABELS = {
  [POSUDBA_STATUS.DRAFT]: 'Nacrt',
  [POSUDBA_STATUS.ACTIVE]: 'Aktivan',
  [POSUDBA_STATUS.ARCHIVED]: 'Arhiviran',
};

const DEFAULT_TITLE = 'Ugovor o posudbi stana (besplatno korištenje)';

const DEFAULT_CONDITIONS =
  'Posudoprimac koristi stan pažljivo, održava ga u urednom stanju, poštuje kućni red i ne otuđuje predmet posudbe. Posuditelj zadržava pravo pregleda uz prethodnu obavijest.';

const DEFAULT_UTILITIES =
  'Režije i troškovi korištenja snosi posudoprimac, osim ako nije drukčije navedeno u ovom ugovoru.';

const TEMPLATE_SECTIONS = [
  {
    id: 'uvod',
    title: '1. Uvod',
    paragraphs: [
      'Ovim Ugovorom o posudbi stana posuditelj ustupa posudoprimcu stan na besplatno korištenje, bez naknade za najam.',
      'Posudba stana nije ugovor o najmu — ne postoji obveza plaćanja najamnine, već obveza vraćanja stana u dogovorenom stanju po isteku posudbe.',
    ],
  },
  {
    id: 'predmet',
    title: '2. Predmet posudbe',
    paragraphs: [
      'Predmet posudbe je stan naveden u ovom ugovoru, koji posudoprimac koristi isključivo u dogovorenu svrhu i uz poštivanje uvjeta posudbe.',
    ],
  },
  {
    id: 'besplatno',
    title: '3. Besplatno korištenje',
    paragraphs: [
      'Posudoprimac ne plaća najamninu. Posudba ne stvara odnos iznajmljivača i najmoprimca u smislu propisa o najmu stanova.',
      'Eventualni troškovi režija, komunalija i održavanja uređuju se prema unosu u ovom ugovoru.',
    ],
  },
  {
    id: 'obveze',
    title: '4. Obveze stranaka',
    paragraphs: [
      'Posuditelj ustupa stan u dogovorenom stanju. Posudoprimac ga koristi pažljivo, ne otuđuje ga i vraća po isteku ili raskidu posudbe.',
      'Posudoprimac je dužan održavati red, poštivati susjede i ne koristiti stan suprotno dogovorenoj svrsi.',
    ],
  },
  {
    id: 'trajanje',
    title: '5. Trajanje',
    paragraphs: [
      'Posudba traje od dogovorenog datuma početka do datuma isteka ili do pisane obavijesti o raskidu, sukladno uvjetima ovog ugovora.',
    ],
  },
  {
    id: 'raskid',
    title: '6. Raskid posudbe',
    paragraphs: [
      'Svaka stranka može raskinuti posudbu uz obavijest druge stranke u razumnom roku, osim ako je u ugovoru određen duži otkazni rok.',
      'Po raskidu posudoprimac vraća stan u dogovorenom stanju, uključujući predane ključeve i dokumentaciju.',
    ],
  },
];

module.exports = {
  POSUDBA_STANA_VERSION,
  POSUDBA_STATUS,
  POSUDBA_STATUS_LABELS,
  DEFAULT_TITLE,
  DEFAULT_CONDITIONS,
  DEFAULT_UTILITIES,
  TEMPLATE_SECTIONS,
};
