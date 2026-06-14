const { ROLES } = require('./roles');

const TERMS_VERSION = '1.0.0';

const TERMS_AUDIENCE = {
  IZNAJMLJIVAC: 'iznajmljivac',
  KORISNIK: 'korisnik',
  AGENT: 'agent',
};

/** Uloge koje moraju prihvatiti uvjete pri prvom pristupu */
const TERMS_REQUIRED_ROLES = [ROLES.IZNAJMLJIVAC, ROLES.KORISNIK, ROLES.AGENT];

function getTermsAudienceForRole(role) {
  if (role === ROLES.IZNAJMLJIVAC) return TERMS_AUDIENCE.IZNAJMLJIVAC;
  if (role === ROLES.KORISNIK) return TERMS_AUDIENCE.KORISNIK;
  if (role === ROLES.AGENT) return TERMS_AUDIENCE.AGENT;
  return null;
}

const PLATFORM_TERMS = {
  [TERMS_AUDIENCE.IZNAJMLJIVAC]: {
    id: TERMS_AUDIENCE.IZNAJMLJIVAC,
    version: TERMS_VERSION,
    title: 'Uvjeti korištenja i Ugovor o korištenju platforme — Iznajmljivač (vlasnik)',
    subtitle: 'Ugovor između vlasnika stana i Commensalis platforme',
    effectiveDate: '2026-06-01',
    sections: [
      {
        id: 'predmet',
        title: '1. Predmet ugovora',
        paragraphs: [
          'Ovim Ugovorom regulira se korištenje digitalne platforme UgovorApp (u daljnjem tekstu: Platforma) od strane fizičke ili pravne osobe — vlasnika stana ili ovlaštenog iznajmljivača (u daljnjem tekstu: Korisnik).',
          'Platforma omogućuje registraciju objekta, pripremu dokumentacije, sklapanje ugovora o najmu, vođenje financija i komunikaciju sa stanojmoprimcem u skladu s važećim propisima Republike Hrvatske.',
        ],
      },
      {
        id: 'tocnost',
        title: '2. Istinitost podataka',
        paragraphs: [
          'Korisnik jamči da su svi uneseni podaci o stanu, vlasništvu, brojilima, opremi i stanju objekta istiniti, potpuni i ažurni.',
          'Korisnik je odgovoran za posljedice netočnih ili nepotpunih podataka prema stanojmoprimcu, Platformi i trećim stranama.',
        ],
      },
      {
        id: 'vlasnistvo',
        title: '3. Vlasništvo i ovlast',
        paragraphs: [
          'Korisnik jamči da je vlasnik stana ili da djeluje na temelju valjane punomoći za sklapanje ugovora o najmu.',
          'Korisnik jamči da stan nije iznajmljen drugoj osobi na način koji bi spriječio sklapanje novog ugovora putem Platforme, osim ako je to na Platformi jasno naznačeno.',
        ],
      },
      {
        id: 'platforma',
        title: '4. Prava i obveze Platforme',
        paragraphs: [
          'Platforma pruža tehničku infrastrukturu za registraciju objekta, verifikaciju, pripremu ugovora i vođenje dokumentacije. Platforma nije stranka ugovora o najmu između Korisnika i stanojmoprimca.',
          'Platforma može provoditi automatske i ručne provjere podataka te privremeno ograničiti pristup u slučaju sumnje na zlouporabu.',
        ],
      },
      {
        id: 'naknada',
        title: '5. Naknade',
        paragraphs: [
          'Korištenje određenih funkcija Platforme (npr. pristup sklapanju ugovora) može biti uvjetovano plaćanjem naknade navedene u cjeniku u trenutku korištenja.',
          'Plaćene usluge ne uključuju pravno savjetovanje osim ako nije izričito navedeno.',
        ],
      },
      {
        id: 'privatnost',
        title: '6. Privatnost i podaci',
        paragraphs: [
          'Platforma obrađuje osobne podatke u skladu s GDPR-om i Politikom privatnosti. Korisnik pristaje na obradu podataka nužnu za pružanje usluge.',
          'Anonimizirani agregirani podaci mogu se koristiti za poboljšanje usluge i statističke svrhe, u skladu s Politikom privatnosti.',
        ],
      },
      {
        id: 'odgovornost',
        title: '7. Ograničenje odgovornosti',
        paragraphs: [
          'Platforma ne odgovara za odnos između Korisnika i stanojmoprimca niti za ispunjenje obveza iz ugovora o najmu.',
          'Platforma ne jamči neprekidnu dostupnost usluge, ali nastoji održavati visoku razinu pouzdanosti.',
        ],
      },
      {
        id: 'trajanje',
        title: '8. Trajanje i raskid',
        paragraphs: [
          'Ugovor stupa na snagu prihvaćanjem ovih Uvjeta. Korisnik može zatražiti brisanje accounta u skladu s pravilima Platforme.',
          'Platforma može suspendirati account u slučaju kršenja Uvjeta ili zakonskih obveza.',
        ],
      },
      {
        id: 'prihvat',
        title: '9. Prihvaćanje',
        paragraphs: [
          'Klikom na „Prihvaćam uvjete“ Korisnik potvrđuje da je pročitao, razumio i prihvatio ove Uvjete korištenja i Ugovor o korištenju platforme.',
        ],
      },
    ],
  },
  [TERMS_AUDIENCE.KORISNIK]: {
    id: TERMS_AUDIENCE.KORISNIK,
    version: TERMS_VERSION,
    title: 'Uvjeti korištenja i Ugovor o korištenju platforme — Stanojmoprimac / Sustanar',
    subtitle: 'Ugovor između stanojmoprimca (ili sustanara) i UgovorApp platforme',
    effectiveDate: '2026-06-01',
    sections: [
      {
        id: 'predmet',
        title: '1. Predmet ugovora',
        paragraphs: [
          'Ovim Ugovorom regulira se korištenje Platforme UgovorApp od strane stanojmoprimca ili sustanara (u daljnjem tekstu: Korisnik) koji sudjeluje u ugovoru o najmu.',
          'Platforma omogućuje pregled ugovora, plaćanja, brojila, komunikaciju sa stanodavcem i vođenje dokumentacije vezanih uz najam.',
        ],
      },
      {
        id: 'uloga',
        title: '2. Uloga sustanara',
        paragraphs: [
          'Sustanar je korisnik Platforme koji nije nositelj glavnog ugovora o najmu, ali ima pristup određenim funkcijama u skladu s pozivom i ugovorom nositelja.',
          'Sustanar se obvezuje poštivati ista pravila točnosti podataka i pristojnog korištenja Platforme kao i stanojmoprimac.',
        ],
      },
      {
        id: 'tocnost',
        title: '3. Istinitost podataka',
        paragraphs: [
          'Korisnik jamči da su identifikacijski i kontakt podaci točni te da će ih ažurirati po potrebi.',
          'Korisnik ne smije unositi lažne podatke o stanu, brojilima ili plaćanjima.',
        ],
      },
      {
        id: 'ugovor',
        title: '4. Odnos prema ugovoru o najmu',
        paragraphs: [
          'Platforma nije stranka ugovora o najmu. Prava i obveze iz najma uređuju ugovor sklopljen između stanodavca i stanojmoprimca.',
          'Korisnik pristaje da Platforma pohranjuje dokumentaciju i statuse u svrhu transparentnosti između stranaka.',
        ],
      },
      {
        id: 'platforma',
        title: '5. Korištenje Platforme',
        paragraphs: [
          'Korisnik koristi Platformu isključivo u vezi s aktivnim ili arhiviranim ugovorom o najmu na koji je pozvan.',
          'Zabranjena je zlouporaba, uključujući neovlašteni pristup tuđim podacima ili lažno predstavljanje.',
        ],
      },
      {
        id: 'privatnost',
        title: '6. Privatnost',
        paragraphs: [
          'Osobni podaci obrađuju se u skladu s GDPR-om. Korisnik ima pravo pristupa, ispravka i brisanja u granicama zakonskih obveza Platforme.',
        ],
      },
      {
        id: 'odgovornost',
        title: '7. Odgovornost',
        paragraphs: [
          'Platforma ne odgovara za sporove između stanodavca i stanojmoprimca osim ako nije drukčije propisano posebnim pravilima Platforme za rješavanje sporova.',
        ],
      },
      {
        id: 'prihvat',
        title: '8. Prihvaćanje',
        paragraphs: [
          'Klikom na „Prihvaćam uvjete“ Korisnik potvrđuje da je pročitao i prihvatio ove Uvjete korištenja i Ugovor o korištenju platforme.',
        ],
      },
    ],
  },
  [TERMS_AUDIENCE.AGENT]: {
    id: TERMS_AUDIENCE.AGENT,
    version: TERMS_VERSION,
    title: 'Uvjeti korištenja i Ugovor o korištenju platforme — Agencija / poslovni korisnik',
    subtitle: 'Ugovor između agencije ili poslovnog subjekta i Commensalis platforme',
    effectiveDate: '2026-06-01',
    sections: [
      {
        id: 'predmet',
        title: '1. Predmet ugovora',
        paragraphs: [
          'Ovim Ugovorom regulira se korištenje digitalne platforme Commensalis (u daljnjem tekstu: Platforma) od strane agencije za posredovanje u prometu nekretninama, upravitelja portfelja ili drugog registriranog poslovnog subjekta (u daljnjem tekstu: Korisnik).',
          'Platforma omogućuje vođenje portfelja klijenata, pripremu i praćenje ugovora o najmu, komunikaciju sa strankama i dokumentaciju u skladu s važećim propisima Republike Hrvatske.',
        ],
      },
      {
        id: 'ovlast',
        title: '2. Ovlasti i zastupanje',
        paragraphs: [
          'Korisnik jamči da djeluje u okviru registrirane djelatnosti i da ima ovlast zastupati klijente u vezi s uslugama koje pruža putem Platforme.',
          'Korisnik je odgovoran za to da su svi podaci o klijentima i objektima uneseni uz valjanu suglasnost i u skladu s propisima o posredovanju i zaštiti podataka.',
        ],
      },
      {
        id: 'tocnost',
        title: '3. Istinitost podataka',
        paragraphs: [
          'Korisnik jamči da su podaci o poslovnom subjektu (naziv, OIB, kontakt) i podaci uneseni u ime klijenata istiniti, potpuni i ažurni.',
          'Korisnik snosi odgovornost za posljedice netočnih ili neovlašteno unesenih podataka prema klijentima, Platformi i trećim stranama.',
        ],
      },
      {
        id: 'platforma',
        title: '4. Prava i obveze Platforme',
        paragraphs: [
          'Platforma pruža tehničku infrastrukturu za registraciju objekata, verifikaciju, pripremu ugovora i vođenje dokumentacije. Platforma nije stranka ugovora o najmu između stanodavca i stanojmoprimca.',
          'Platforma može provoditi provjere podataka te privremeno ograničiti pristup u slučaju sumnje na zlouporabu ili kršenje Uvjeta.',
        ],
      },
      {
        id: 'naknada',
        title: '5. Naknade',
        paragraphs: [
          'Korištenje određenih funkcija Platforme može biti uvjetovano plaćanjem naknade navedene u cjeniku u trenutku korištenja.',
          'Plaćene usluge ne uključuju pravno savjetovanje osim ako nije izričito navedeno.',
        ],
      },
      {
        id: 'privatnost',
        title: '6. Privatnost i podaci',
        paragraphs: [
          'Platforma obrađuje osobne podatke u skladu s GDPR-om i Politikom privatnosti. Korisnik pristaje na obradu podataka nužnu za pružanje usluge te je dužan osigurati pravnu osnovu za podatke klijenata koje unosi.',
        ],
      },
      {
        id: 'odgovornost',
        title: '7. Ograničenje odgovornosti',
        paragraphs: [
          'Platforma ne odgovara za odnos između stanodavca i stanojmoprimca niti za radnje Korisnika prema svojim klijentima izvan okvira tehničke usluge.',
          'Platforma ne jamči neprekidnu dostupnost usluge, ali nastoji održavati visoku razinu pouzdanosti.',
        ],
      },
      {
        id: 'prihvat',
        title: '8. Prihvaćanje',
        paragraphs: [
          'Klikom na „Prihvaćam uvjete“ Korisnik potvrđuje da je pročitao, razumio i prihvatio ove Uvjete korištenja i Ugovor o korištenju platforme.',
        ],
      },
    ],
  },
};

function getTermsDocument(audience) {
  return PLATFORM_TERMS[audience] || null;
}

function getTermsForRole(role) {
  const audience = getTermsAudienceForRole(role);
  if (!audience) return null;
  return getTermsDocument(audience);
}

function roleRequiresTerms(role) {
  return TERMS_REQUIRED_ROLES.includes(role);
}

module.exports = {
  TERMS_VERSION,
  TERMS_AUDIENCE,
  TERMS_REQUIRED_ROLES,
  PLATFORM_TERMS,
  getTermsAudienceForRole,
  getTermsDocument,
  getTermsForRole,
  roleRequiresTerms,
};
