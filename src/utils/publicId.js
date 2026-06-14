const crypto = require('crypto');

const PREFIX = {
  USER: 'usr',
  OBJECT: 'obj',
  CONTRACT: 'ctr',
  CONTRACT_ACCESS: 'cas',
  AGENCY: 'agc',
  FAMILY_AGREEMENT: 'fam',
  ROOMMATE_AGREEMENT: 'rmg',
  POSUDBA_STANA: 'psd',
};

function generatePublicId(prefix) {
  const slug = crypto.randomUUID().replace(/-/g, '');
  return `${prefix}_${slug}`;
}

function generateUserPublicId() {
  return generatePublicId(PREFIX.USER);
}

function generateObjectPublicId() {
  return generatePublicId(PREFIX.OBJECT);
}

function generateContractPublicId() {
  return generatePublicId(PREFIX.CONTRACT);
}

function generateContractAccessSessionPublicId() {
  return generatePublicId(PREFIX.CONTRACT_ACCESS);
}

function generateAgencyPublicId() {
  return generatePublicId(PREFIX.AGENCY);
}

function generateFamilyAgreementPublicId() {
  return generatePublicId(PREFIX.FAMILY_AGREEMENT);
}

function generateRoommateAgreementPublicId() {
  return generatePublicId(PREFIX.ROOMMATE_AGREEMENT);
}

function generatePosudbaStanaPublicId() {
  return generatePublicId(PREFIX.POSUDBA_STANA);
}

module.exports = {
  PREFIX,
  generatePublicId,
  generateUserPublicId,
  generateObjectPublicId,
  generateContractPublicId,
  generateContractAccessSessionPublicId,
  generateAgencyPublicId,
  generateFamilyAgreementPublicId,
  generateRoommateAgreementPublicId,
  generatePosudbaStanaPublicId,
};
