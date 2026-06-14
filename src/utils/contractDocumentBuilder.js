const {
  DOCUMENT_VERSION,
  HASH_CANONICAL_FIELDS,
  FINANCE_LINE_ITEM_KINDS,
} = require('../constants/contractDocument');
const { computeDocumentHash } = require('./contractHash');

function pickCanonicalFields(documentPackage) {
  const canonical = {};
  for (const key of HASH_CANONICAL_FIELDS) {
    if (documentPackage[key] !== undefined) {
      canonical[key] = documentPackage[key];
    }
  }
  return canonical;
}

function mapRoomAnnex(room, index) {
  return {
    ordinal: index + 1,
    type: room.type,
    note: room.note?.trim() || '',
    hasPhoto: !!room.photo?.name || !!room.photo?.storageKey,
  };
}

function mapMeterAnnex(meter) {
  return {
    type: meter.type,
    serial: meter.serial?.trim() || '',
    location: meter.location?.trim() || '',
    isShared: !!meter.isShared,
  };
}

function mapEquipmentAnnex(item) {
  return {
    id: item.id,
    type: item.type,
    customName: item.customName?.trim() || '',
    hasWarranty: !!item.hasWarranty,
    warrantyDocumentName: item.warrantyDocument?.name || null,
  };
}

function buildFinanceLineItems({ monthlyRent, depositAmount, answers = {} }) {
  const items = [];

  if (depositAmount != null) {
    items.push({
      kind: FINANCE_LINE_ITEM_KINDS.POLOG,
      label: 'Polog (jamčevina)',
      amount: depositAmount,
      currency: 'EUR',
      schedule: 'jednokratno',
    });
  }

  if (monthlyRent != null) {
    items.push({
      kind: FINANCE_LINE_ITEM_KINDS.NAJAMNINA,
      label: 'Najamnina',
      amount: monthlyRent,
      currency: 'EUR',
      schedule: answers.rent_payment?.optionId === 'monthly_advance' ? 'unaprijed' : 'mjesečno',
    });
  }

  const utilitiesAnswer = answers.utilities_split?.optionId;
  if (utilitiesAnswer === 'tenant_all' || utilitiesAnswer === 'split') {
    items.push(
      { kind: FINANCE_LINE_ITEM_KINDS.STRUJA, label: 'Struja', amount: null, currency: 'EUR', schedule: 'po obračunu' },
      { kind: FINANCE_LINE_ITEM_KINDS.VODA, label: 'Voda', amount: null, currency: 'EUR', schedule: 'po obračunu' },
      { kind: FINANCE_LINE_ITEM_KINDS.KOMUNALIJE, label: 'Komunalije', amount: null, currency: 'EUR', schedule: 'po obračunu' }
    );
  }

  return items;
}

function buildObjectSnapshot(object) {
  if (!object) return null;

  return {
    id: object.id,
    name: object.name,
    address: object.address,
    city: object.city,
    county: object.county,
    country: object.country,
    areaSqm: object.areaSqm,
    locationType: object.locationType,
    cadastral: {
      municipality: object.cadastralMunicipality || '',
      parcel: object.cadastralParcel || '',
      subEntry: object.cadastralSubEntry || '',
      unitNumber: object.cadastralUnitNumber || '',
      landRegistryEntry: object.landRegistryEntry || '',
    },
    layout: {
      stanLayoutType: object.stanLayoutType,
      roomCount: object.roomCount,
      bedroomCount: object.bedroomCount,
      floorKind: object.floorKind,
      floorNumber: object.floorNumber,
      orientation: object.orientation,
      yearBuilt: object.yearBuilt,
    },
    technical: {
      heatingType: object.heatingType,
      energyClass: object.energyClass,
      windowType: object.windowType,
      hasElevator: object.hasElevator,
      elevatorType: object.elevatorType,
    },
    building: object.building || null,
    houseRules: object.houseRules || null,
    annexes: {
      rooms: (object.roomDetails || []).map(mapRoomAnnex),
      meters: (object.meters || []).filter((m) => m.serial?.trim()).map(mapMeterAnnex),
      equipment: (object.equipmentItems || []).map(mapEquipmentAnnex),
    },
    snapshotAt: new Date().toISOString(),
  };
}

/**
 * Sastavlja paket dokumenta spreman za PDF render i hash provjeru.
 * Poziva se pri finalizaciji ugovora (status pending) i kasnije pri potpisu (status active).
 */
function buildContractDocumentPackage({
  contract,
  object = null,
  participants = [],
  formedAt = new Date().toISOString(),
}) {
  const landlord = participants.find((p) => p.role === 'stanodavac') || {
    id: contract.landlordId,
    name: contract.landlordName,
    role: 'stanodavac',
  };
  const tenant = participants.find((p) => p.role === 'stanojmoprimac') || null;

  const objectSnapshot = buildObjectSnapshot(object);

  const finance = {
    monthlyRent: contract.monthlyRent ?? null,
    depositAmount: contract.depositAmount ?? null,
    currency: 'EUR',
    lineItems: buildFinanceLineItems({
      monthlyRent: contract.monthlyRent,
      depositAmount: contract.depositAmount,
      answers: contract.answers,
    }),
  };

  const documentPackage = {
    version: DOCUMENT_VERSION,
    contractId: contract.id,
    formedAt,
    meta: {
      title: 'Ugovor o najmu stana',
      contractNumber: contract.id,
      status: contract.status,
      objectName: contract.objectName,
      objectAddress: contract.objectAddress,
    },
    parties: {
      landlord: {
        id: landlord.publicId || landlord.id,
        name: landlord.name || landlord.fullName || contract.landlordName,
        oib: landlord.oib || null,
      },
      tenant: tenant
        ? {
            id: tenant.publicId || tenant.id,
            name: tenant.name || tenant.fullName,
            oib: tenant.oib || null,
            isHolder: !!tenant.isHolder,
          }
        : null,
    },
    dates: {
      formedAt,
      startsAt: contract.startsAt || null,
      endsAt: contract.endsAt || null,
      signedAt: null,
    },
    objectSnapshot,
    articles: contract.articles || [],
    clauses: contract.clauses || [],
    finance,
  };

  const integrity = computeDocumentHash(pickCanonicalFields(documentPackage));

  return {
    ...documentPackage,
    integrity,
  };
}

module.exports = {
  buildContractDocumentPackage,
  buildObjectSnapshot,
  buildFinanceLineItems,
};
