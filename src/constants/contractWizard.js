/** Sekcije kreiranja ugovora — upitnik po koracima */

/** Pilot: dopusti kreiranje ugovora i bez verificiranog stana */
const CONTRACT_CREATION_PILOT = true;

const CONTRACT_SECTIONS = [
  {
    id: 1,
    key: 'predmet',
    title: 'Predmet ugovora',
    subtitle: 'Stan, stranke, početak najma',
  },
  {
    id: 2,
    key: 'trajanje_najam',
    title: 'Trajanje i najamnina',
    subtitle: 'Rok, iznos, dinamika plaćanja',
  },
  {
    id: 3,
    key: 'jamcevina',
    title: 'Jamčevina',
    subtitle: 'Visina, način i povrat',
  },
  {
    id: 4,
    key: 'komunalije',
    title: 'Komunalije i troškovi',
    subtitle: 'Tko snosi režije',
  },
  {
    id: 5,
    key: 'obveze',
    title: 'Obveze stranaka',
    subtitle: 'Održavanje, kućni red, promjene',
  },
  {
    id: 6,
    key: 'raskid',
    title: 'Raskid ugovora',
    subtitle: 'Otkazni rokovi i uvjeti',
  },
  {
    id: 7,
    key: 'pregled',
    title: 'Pregled ugovora',
    subtitle: 'Sastavljeni članci prije spremanja',
  },
];

const CONTRACT_SECTION_COUNT = CONTRACT_SECTIONS.length;

const ANSWER_TYPE = {
  OPTION: 'option',
  CUSTOM: 'custom',
};

/** Biblioteka klauzula — opcija odgovora umeće odgovarajući tekst */
const CLAUSE_LIBRARY = {
  'predmet.standard_rental': {
    article: 1,
    articleTitle: 'Predmet ugovora',
    subsection: '1.1',
    text: 'Stanodavac daje u najam, a stanojmoprimac prima u najam stan naveden u ovom ugovoru, isključivo za stanovanje, sukladno važećim propisima.',
  },
  'duration.fixed_12m': {
    article: 2,
    articleTitle: 'Trajanje ugovora',
    subsection: '2.1',
    text: 'Ugovor se sklapa na određeno vrijeme od 12 mjeseci i istječe istekom ugovorenog roka, osim ako stranke pisano ne produže najam.',
  },
  'duration.fixed_custom': {
    article: 2,
    articleTitle: 'Trajanje ugovora',
    subsection: '2.1',
    text: 'Ugovor se sklapa na određeno vrijeme od {value} i istječe istekom ugovorenog roka, osim ako stranke pisano ne produže najam.',
  },
  'duration.indefinite': {
    article: 2,
    articleTitle: 'Trajanje ugovora',
    subsection: '2.1',
    text: 'Ugovor se sklapa na neodređeno vrijeme uz poštivanje otkaznih rokova propisanih ovim ugovorom i zakonom.',
  },
  'rent.monthly_advance': {
    article: 3,
    articleTitle: 'Najamnina',
    subsection: '3.1',
    text: 'Najamnina se plaća mjesečno unaprijed, najkasnije do 5. dana u mjesecu za tekući mjesec najma, na žiro-račun stanodavca.',
  },
  'rent.monthly_arrears': {
    article: 3,
    articleTitle: 'Najamnina',
    subsection: '3.2',
    text: 'Najamnina se plaća mjesečno za prethodni mjesec najma, najkasnije do 15. dana sljedećeg mjeseca.',
  },
  'deposit.one_month': {
    article: 4,
    articleTitle: 'Jamčevina',
    subsection: '4.1',
    text: 'Stanojmoprimac plaća jamčevinu u visini jedne mjesečne najamnine prije predaje stana u posjed. Jamčevina se vraća u roku od 15 dana od predaje stana, umanjena za dospjele obveze.',
  },
  'deposit.two_months': {
    article: 4,
    articleTitle: 'Jamčevina',
    subsection: '4.1',
    text: 'Stanojmoprimac plaća jamčevinu u visini dviju mjesečnih najamnina prije predaje stana u posjed. Jamčevina se vraća u roku od 15 dana od predaje stana, umanjena za dospjele obveze.',
  },
  'deposit.none': {
    article: 4,
    articleTitle: 'Jamčevina',
    subsection: '4.1',
    text: 'Stranke su suglasne da se jamčevina ne plaća.',
  },
  'deposit.custom': {
    article: 4,
    articleTitle: 'Jamčevina',
    subsection: '4.2',
    text: 'Stranke su dogovorile sljedeće u vezi jamčevine: {value}',
  },
  'utilities.tenant_all': {
    article: 5,
    articleTitle: 'Komunalije i troškovi',
    subsection: '5.1',
    text: 'Stanojmoprimac snosi sve troškove režija (struja, voda, plin/grijanje, internet i druge komunalije) prema stvarnoj potrošnji.',
  },
  'utilities.split_heating': {
    article: 5,
    articleTitle: 'Komunalije i troškovi',
    subsection: '5.1',
    text: 'Stanojmoprimac snosi troškove struje, vode i interneta. Troškovi grijania dijele se prema očitanju ili udjelu u zgradi.',
  },
  'utilities.landlord_included': {
    article: 5,
    articleTitle: 'Komunalije i troškovi',
    subsection: '5.2',
    text: 'Najamnina uključuje troškove režija navedene u ovom ugovoru. Ostale režije snosi stanojmoprimac.',
  },
  'utilities.custom': {
    article: 5,
    articleTitle: 'Komunalije i troškovi',
    subsection: '5.3',
    text: 'Stranke su dogovorile podjelu troškova na sljedeći način: {value}',
  },
  'obligations.standard': {
    article: 6,
    articleTitle: 'Obveze stranaka',
    subsection: '6.1',
    text: 'Stanojmoprimac je dužan održavati stan u urednom stanju, poštivati kućni red i ne vršiti preinake bez pisanog odobrenja stanodavca.',
  },
  'obligations.landlord_repairs': {
    article: 6,
    articleTitle: 'Obveze stranaka',
    subsection: '6.2',
    text: 'Stanodavac snosi troškove većih i nepredviđenih popravaka na stanu i zajedničkim instalacijama, osim ako je šteta nastala krivnjom stanojmoprimca.',
  },
  'obligations.custom': {
    article: 6,
    articleTitle: 'Obveze stranaka',
    subsection: '6.3',
    text: 'Stranke su dogovorile dodatne obveze: {value}',
  },
  'termination.notice_30': {
    article: 7,
    articleTitle: 'Raskid ugovora',
    subsection: '7.1',
    text: 'Svaka stranka može otkazati ugovor uz otkazni rok od 30 dana, pisanim putem, osim u slučajevima bitne povrede obveza.',
  },
  'termination.notice_90': {
    article: 7,
    articleTitle: 'Raskid ugovora',
    subsection: '7.1',
    text: 'Svaka stranka može otkazati ugovor uz otkazni rok od 90 dana, pisanim putem, osim u slučajevima bitne povrede obveza.',
  },
  'termination.law_only': {
    article: 7,
    articleTitle: 'Raskid ugovora',
    subsection: '7.2',
    text: 'Raskid ugovora moguć je isključivo pod uvjetima propisanim zakonom i ovim ugovorom.',
  },
  'termination.custom': {
    article: 7,
    articleTitle: 'Raskid ugovora',
    subsection: '7.3',
    text: 'Stranke su dogovorile sljedeće uvjete raskida: {value}',
  },
};

const CONTRACT_QUESTIONS = {
  1: [
    {
      key: 'contract_subject',
      text: 'Kakav je predmet ovog ugovora?',
      options: [
        {
          id: 'standard_rental',
          label: 'Stan u najam isključivo za stanovanje',
          clauseKey: 'predmet.standard_rental',
        },
      ],
      allowCustom: false,
    },
  ],
  2: [
    {
      key: 'contract_duration',
      text: 'Na koje se vrijeme sklapa ugovor?',
      options: [
        {
          id: 'fixed_12m',
          label: 'Određeno — 12 mjeseci',
          clauseKey: 'duration.fixed_12m',
        },
        {
          id: 'indefinite',
          label: 'Neodređeno vrijeme',
          clauseKey: 'duration.indefinite',
        },
      ],
      allowCustom: true,
      customLabel: 'Određeno — ručni unos trajanja',
      customClauseKey: 'duration.fixed_custom',
      customPlaceholder: 'npr. 24 mjeseca',
    },
    {
      key: 'rent_payment',
      text: 'Kada se plaća najamnina?',
      options: [
        {
          id: 'monthly_advance',
          label: 'Mjesečno unaprijed (do 5. u mjesecu)',
          clauseKey: 'rent.monthly_advance',
        },
        {
          id: 'monthly_arrears',
          label: 'Mjesečno za prethodni mjesec (do 15.)',
          clauseKey: 'rent.monthly_arrears',
        },
      ],
      allowCustom: false,
    },
  ],
  3: [
    {
      key: 'deposit_type',
      text: 'Kako se uređuje jamčevina?',
      options: [
        {
          id: 'one_month',
          label: 'Jedna mjesečna najamnina',
          clauseKey: 'deposit.one_month',
        },
        {
          id: 'two_months',
          label: 'Dvije mjesečne najamnine',
          clauseKey: 'deposit.two_months',
        },
        {
          id: 'none',
          label: 'Bez jamčevine',
          clauseKey: 'deposit.none',
        },
      ],
      allowCustom: true,
      customLabel: 'Poseban dogovor (ručni unos)',
      customClauseKey: 'deposit.custom',
      customPlaceholder: 'Opišite visinu, rok i način povrata jamčevine',
    },
  ],
  4: [
    {
      key: 'utilities_split',
      text: 'Tko snosi komunalije i režije?',
      options: [
        {
          id: 'tenant_all',
          label: 'Stanojmoprimac sve režije',
          clauseKey: 'utilities.tenant_all',
        },
        {
          id: 'split_heating',
          label: 'Stanojmoprimac režije, grijanje prema očitanju',
          clauseKey: 'utilities.split_heating',
        },
        {
          id: 'landlord_included',
          label: 'Dio režija uključen u najamninu',
          clauseKey: 'utilities.landlord_included',
        },
      ],
      allowCustom: true,
      customLabel: 'Posebna podjela (ručni unos)',
      customClauseKey: 'utilities.custom',
      customPlaceholder: 'Opišite tko snosi struju, vodu, plin, internet…',
    },
  ],
  5: [
    {
      key: 'party_obligations',
      text: 'Koje su osnovne obveze stanojmoprimca?',
      options: [
        {
          id: 'standard',
          label: 'Uobičajeno održavanje i kućni red',
          clauseKey: 'obligations.standard',
        },
        {
          id: 'landlord_repairs',
          label: 'Uobičajeno + veće popravke na stanodavcu',
          clauseKey: 'obligations.landlord_repairs',
        },
      ],
      allowCustom: true,
      customLabel: 'Dodatne obveze (ručni unos)',
      customClauseKey: 'obligations.custom',
      customPlaceholder: 'npr. zabrana pušenja, ljubimci, preinake…',
    },
  ],
  6: [
    {
      key: 'termination_terms',
      text: 'Kako se ugovor može raskinuti?',
      options: [
        {
          id: 'notice_30',
          label: 'Otkazni rok 30 dana',
          clauseKey: 'termination.notice_30',
        },
        {
          id: 'notice_90',
          label: 'Otkazni rok 90 dana',
          clauseKey: 'termination.notice_90',
        },
        {
          id: 'law_only',
          label: 'Samo po zakonu',
          clauseKey: 'termination.law_only',
        },
      ],
      allowCustom: true,
      customLabel: 'Posebni uvjeti raskida (ručni unos)',
      customClauseKey: 'termination.custom',
      customPlaceholder: 'Opišite otkazne rokove i iznimke',
    },
  ],
};

function getQuestionsForSection(sectionId) {
  return CONTRACT_QUESTIONS[sectionId] || [];
}

function getInitialAnswers() {
  const answers = {};
  for (let section = 1; section < CONTRACT_SECTION_COUNT; section++) {
    for (const q of getQuestionsForSection(section)) {
      answers[q.key] = { type: null, optionId: null, customText: '' };
    }
  }
  return answers;
}

function resolveClauseText(clauseKey, customText = '') {
  const clause = CLAUSE_LIBRARY[clauseKey];
  if (!clause) return null;
  return clause.text.replace(/\{value\}/g, customText.trim());
}

function assembleClauses(answers) {
  const clauses = [];

  for (let section = 1; section < CONTRACT_SECTION_COUNT; section++) {
    for (const question of getQuestionsForSection(section)) {
      const answer = answers[question.key];
      if (!answer?.type) continue;

      let clauseKey = null;
      let customText = '';

      if (answer.type === ANSWER_TYPE.OPTION) {
        const option = question.options.find((o) => o.id === answer.optionId);
        clauseKey = option?.clauseKey;
      } else if (answer.type === ANSWER_TYPE.CUSTOM && answer.customText?.trim()) {
        clauseKey = question.customClauseKey;
        customText = answer.customText.trim();
      }

      if (!clauseKey) continue;

      const template = CLAUSE_LIBRARY[clauseKey];
      if (!template) continue;

      clauses.push({
        questionKey: question.key,
        clauseKey,
        article: template.article,
        articleTitle: template.articleTitle,
        subsection: template.subsection,
        text: resolveClauseText(clauseKey, customText),
      });
    }
  }

  return clauses.sort((a, b) => {
    if (a.article !== b.article) return a.article - b.article;
    return String(a.subsection).localeCompare(String(b.subsection));
  });
}

function groupClausesByArticle(clauses) {
  const map = new Map();
  for (const clause of clauses) {
    if (!map.has(clause.article)) {
      map.set(clause.article, {
        article: clause.article,
        title: clause.articleTitle,
        subsections: [],
      });
    }
    map.get(clause.article).subsections.push(clause);
  }
  return [...map.values()].sort((a, b) => a.article - b.article);
}

function validateContractSection(sectionId, answers, meta = {}) {
  if (sectionId === 1) {
    if (!meta.objectPublicId) return 'Odaberi stan za koji se sklapa ugovor.';
  }

  if (sectionId === CONTRACT_SECTION_COUNT) return null;

  for (const question of getQuestionsForSection(sectionId)) {
    const answer = answers[question.key];
    if (!answer?.type) {
      return `Odgovori na pitanje: „${question.text}”`;
    }
    if (answer.type === ANSWER_TYPE.CUSTOM && !answer.customText?.trim()) {
      return `Unesi ručni odgovor za: „${question.text}”`;
    }
  }

  return null;
}

function getQuestionnairePayload() {
  return {
    sections: CONTRACT_SECTIONS,
    questions: CONTRACT_QUESTIONS,
    sectionCount: CONTRACT_SECTION_COUNT,
  };
}

module.exports = {
  CONTRACT_CREATION_PILOT,
  CONTRACT_SECTIONS,
  CONTRACT_SECTION_COUNT,
  CONTRACT_QUESTIONS,
  ANSWER_TYPE,
  CLAUSE_LIBRARY,
  getQuestionsForSection,
  getInitialAnswers,
  assembleClauses,
  groupClausesByArticle,
  validateContractSection,
  getQuestionnairePayload,
};
