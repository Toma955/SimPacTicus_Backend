/**
 * Specifikacija dokumenta ugovora — verzija sheme za PDF + hash.
 * Svaka promjena strukture zahtijeva bump DOCUMENT_VERSION.
 */
const DOCUMENT_VERSION = '1.0.0';

const HASH_ALGORITHM = 'SHA-256';

/** Redoslijed sekcija u finalnom PDF-u */
const DOCUMENT_SECTIONS = [
  { id: 'cover', title: 'Naslovnica', order: 1 },
  { id: 'parties', title: 'Stranke ugovora', order: 2 },
  { id: 'subject', title: 'Predmet ugovora', order: 3 },
  { id: 'articles', title: 'Odredbe ugovora', order: 4 },
  { id: 'finance', title: 'Financijske stavke', order: 5 },
  { id: 'annex_object', title: 'Prilog A — Opis stana', order: 6 },
  { id: 'annex_rooms', title: 'Prilog B — Popis prostorija', order: 7 },
  { id: 'annex_meters', title: 'Prilog C — Mjerila', order: 8 },
  { id: 'annex_equipment', title: 'Prilog D — Oprema i uređaji', order: 9 },
  { id: 'annex_house_rules', title: 'Prilog E — Kućni red', order: 10 },
  { id: 'signatures', title: 'Potpisi stranaka', order: 11 },
  { id: 'integrity', title: 'Integritet dokumenta', order: 12 },
];

/** Ključevi koji ulaze u kanonski JSON za hash (redoslijed je fiksiran u builderu) */
const HASH_CANONICAL_FIELDS = [
  'version',
  'contractId',
  'formedAt',
  'parties',
  'dates',
  'objectSnapshot',
  'articles',
  'finance',
];

const FINANCE_LINE_ITEM_KINDS = {
  POLOG: 'polog',
  NAJAMNINA: 'najamnina',
  STRUJA: 'struja',
  VODA: 'voda',
  KOMUNALIJE: 'komunalije',
  PLIN: 'plin',
  INTERNET: 'internet',
};

const DOCUMENT_STATUS = {
  NOT_GENERATED: 'not_generated',
  DRAFT: 'draft',
  FINAL: 'final',
  SUPERSEDED: 'superseded',
};

module.exports = {
  DOCUMENT_VERSION,
  HASH_ALGORITHM,
  DOCUMENT_SECTIONS,
  HASH_CANONICAL_FIELDS,
  FINANCE_LINE_ITEM_KINDS,
  DOCUMENT_STATUS,
};
