const STAN_LOCATION_TYPE = {
  ZGRADA: 'zgrada',
  OBITELJSKA_KUCA: 'obiteljska_kuca',
};

const HOUSE_RULES_TYPE = {
  STANDARD: 'standard',
  CUSTOM: 'custom',
};

const ROOM_TYPE = {
  DRUGO: 'drugo',
};

const EQUIPMENT_CUSTOM_TYPE = 'custom';

const FLOOR_KIND = {
  ISPOD_ZEMLJE: 'ispod_zemlje',
  RAZINA_ZEMLJE: 'razina_zemlje',
  MEDUKAT: 'medukat',
  KAT: 'kat',
  POTKROVLJE: 'potkrovje',
};

const STAN_RENOVATION_MIN_AGE_YEARS = 6;

function normalizeFloorKind(floorKind) {
  const legacy = {
    prizemlje: FLOOR_KIND.RAZINA_ZEMLJE,
    suteren: FLOOR_KIND.ISPOD_ZEMLJE,
    minus: FLOOR_KIND.ISPOD_ZEMLJE,
    kat: FLOOR_KIND.KAT,
  };
  return legacy[floorKind] ?? floorKind;
}

function validateFloorNumber(floorKind, floorNumber) {
  const kind = normalizeFloorKind(floorKind);
  const raw = floorNumber === '' || floorNumber == null ? NaN : Number(floorNumber);

  switch (kind) {
    case FLOOR_KIND.RAZINA_ZEMLJE:
      return raw === 0 ? null : 'Razina zemlje je uvijek 0.';
    case FLOOR_KIND.ISPOD_ZEMLJE:
      if (!Number.isInteger(raw) || raw >= 0) {
        return 'Unesi negativan cijeli broj (npr. -1, -2).';
      }
      return null;
    case FLOOR_KIND.MEDUKAT:
      if (Number.isNaN(raw) || raw < 0.5 || (raw * 10) % 10 !== 5) {
        return 'Međukat mora biti 0.5, 1.5, 2.5…';
      }
      return null;
    case FLOOR_KIND.KAT:
      if (!Number.isInteger(raw) || raw < 1) {
        return 'Broj kata mora biti cijeli broj 1 ili više.';
      }
      return null;
    case FLOOR_KIND.POTKROVLJE:
      if (!Number.isInteger(raw) || raw < 1) {
        return 'Kat potkrovlja mora biti pozitivan cijeli broj.';
      }
      return null;
    default:
      return null;
  }
}

function validateOib(oib) {
  const digits = String(oib).replace(/\s/g, '');
  if (!/^\d{11}$/.test(digits)) return false;
  let a = 10;
  for (let i = 0; i < 10; i++) {
    a = (a + Number(digits[i])) % 10;
    if (a === 0) a = 10;
    a = (a * 2) % 11;
  }
  let control = 11 - a;
  if (control === 10) control = 0;
  return control === Number(digits[10]);
}

function isRenovationQuestionRequired(yearBuilt) {
  const year = Number(yearBuilt);
  if (!year) return false;
  return new Date().getFullYear() - year >= STAN_RENOVATION_MIN_AGE_YEARS;
}

function validateStanPayload(payload) {
  if (!payload?.name?.trim()) {
    return 'Naziv objekta je obavezan.';
  }

  if (!payload.cadastralMunicipality?.trim() || !payload.cadastralParcel?.trim()) {
    return 'Katastarska općina i broj čestice su obavezni.';
  }
  if (!payload.landRegistryEntry?.trim()) {
    return 'Broj ZK uloška je obavezan.';
  }
  if (!payload.ownershipDocument?.name && !payload.ownershipDocument?.storageKey) {
    return 'Upload vlasničkog lista je obavezan.';
  }
  if (!payload.locationType) {
    return 'Odaberi je li stan dio zgrade ili obiteljske kuće.';
  }
  if (!payload.address?.trim() || !payload.city?.trim() || !payload.country?.trim() || !payload.county) {
    return 'Adresa, grad, država i županija su obavezni.';
  }

  if (!payload.floorKind) return 'Odaberi poziciju stana u zgradi.';
  const floorError = validateFloorNumber(payload.floorKind, payload.floorNumber);
  if (floorError) return floorError;

  const area = Number(payload.areaSqm);
  if (!area || area <= 0) return 'Kvadratura mora biti veća od 0.';
  if (!payload.stanLayoutType) {
    return 'Odaberi opis stana (garsonjera, jednosoban, višesoban, penthouse).';
  }

  const rooms = Number(payload.roomCount);
  if (!rooms || rooms < 1) return 'Broj prostorija mora biti najmanje 1.';

  const balconies = payload.balconyCount == null ? null : Number(payload.balconyCount);
  if (balconies != null && (Number.isNaN(balconies) || balconies < 0)) {
    return 'Broj balkona mora biti 0 ili više.';
  }
  const terraces = payload.terraceCount == null ? null : Number(payload.terraceCount);
  if (terraces != null && (Number.isNaN(terraces) || terraces < 0)) {
    return 'Broj terasa mora biti 0 ili više.';
  }

  if (!payload.orientation) return 'Orijentacija stana je obavezna.';

  const yearBuilt = Number(payload.yearBuilt);
  const currentYear = new Date().getFullYear();
  if (!yearBuilt || yearBuilt < 1800 || yearBuilt > currentYear) {
    return 'Godina gradnje mora biti ispravna.';
  }

  if (payload.hasMajorRenovation && isRenovationQuestionRequired(yearBuilt)) {
    if (!payload.renovationOver50Percent) {
      return 'Označi da je renovacija obuhvatila više od 50% stana.';
    }
    const renovationYear = Number(payload.lastRenovationYear);
    if (!renovationYear || renovationYear < yearBuilt || renovationYear > currentYear) {
      return 'Godina zadnje renovacije mora biti između godine gradnje i danas.';
    }
  }

  if (payload.hasElevator && !payload.elevatorType) {
    return 'Odaberi vrstu lifta (obični, teretni ili oba).';
  }

  const validMeters = (payload.meters || []).filter((m) => m.serial?.trim());
  if (validMeters.length === 0) return 'Unesi barem jedno mjerilo s serijskim brojem.';

  if (!payload.roomDetails || payload.roomDetails.length !== rooms) {
    return `Popuni svih ${rooms} prostorija.`;
  }
  const missingType = payload.roomDetails.findIndex((r) => !r.type);
  if (missingType !== -1) {
    return `Odaberi vrstu prostorije ${missingType + 1}.`;
  }
  const missingDrugoNote = payload.roomDetails.findIndex(
    (r) => r.type === ROOM_TYPE.DRUGO && !r.note?.trim()
  );
  if (missingDrugoNote !== -1) {
    return `Unesi naziv za prostoriju ${missingDrugoNote + 1} (Drugo).`;
  }

  const bedrooms = Number(payload.bedroomCount);
  if (Number.isNaN(bedrooms) || bedrooms < 0) return 'Broj spavaćih soba nije ispravan.';
  if (bedrooms > rooms) return 'Spavaćih soba ne može biti više od ukupnog broja prostorija.';

  for (let i = 0; i < (payload.equipmentItems || []).length; i++) {
    const item = payload.equipmentItems[i];
    if (!item.type) return `Odaberi vrstu opreme / uređaja ${i + 1}.`;
    if (item.type === EQUIPMENT_CUSTOM_TYPE && !item.customName?.trim()) {
      return `Unesi naziv opreme / uređaja ${i + 1}.`;
    }
    if (item.hasWarranty && !item.warrantyDocument?.name && !item.warrantyDocument?.storageKey) {
      return `Upload dokumentacije garancije za stavku ${i + 1}.`;
    }
  }

  if (payload.locationType === STAN_LOCATION_TYPE.ZGRADA) {
    if (!payload.building?.oib?.trim()) return 'OIB zgrade je obavezan.';
    if (!validateOib(payload.building.oib)) return 'OIB zgrade nije ispravan (11 znamenki).';
  }

  if (payload.houseRules?.type === HOUSE_RULES_TYPE.CUSTOM) {
    const doc = payload.houseRules.document;
    if (!doc?.name && !doc?.storageKey) {
      return 'Upload PDF dokumenta prilagođenog kućnog reda.';
    }
  }

  return null;
}

module.exports = {
  validateStanPayload,
};
