const agencyRepository = require('../repositories/agency.repository');
const {
  AGENCY_MEMBER_ROLE_LABELS,
  AGENCY_VERIFICATION_LABELS,
} = require('../constants/agencies');
const { getLegalEntityPublicMeta } = require('../constants/legalEntityTypes');

function toPublicAgency(membership) {
  if (!membership?.agency) return null;

  const { agency, memberRole } = membership;
  const legalEntity = getLegalEntityPublicMeta(agency.legalEntityType);

  return {
    id: agency.publicId,
    name: agency.name,
    oib: agency.oib,
    contactEmail: agency.contactEmail,
    contactPerson: agency.contactPerson,
    legalEntityType: agency.legalEntityType,
    legalEntityTypeLabel: legalEntity?.label || null,
    legalEntityCategoryLabel: legalEntity?.categoryLabel || null,
    memberRole,
    memberRoleLabel: AGENCY_MEMBER_ROLE_LABELS[memberRole] || memberRole,
    verifiedStatus: agency.verifiedStatus,
    verifiedStatusLabel: AGENCY_VERIFICATION_LABELS[agency.verifiedStatus] || agency.verifiedStatus,
    verifiedAt: agency.verifiedAt,
    createdAt: agency.createdAt,
  };
}

function getMembershipForUser(userId) {
  const membership = agencyRepository.findMembershipForUser(userId);
  return toPublicAgency(membership);
}

function registerAgencyForUser(userId, { companyName, contactPerson, oib, contactEmail, legalEntityType }) {
  const existing = agencyRepository.findByOib(oib);
  if (existing) {
    const error = new Error('OIB poslovnog subjekta je već registriran.');
    error.status = 409;
    throw error;
  }

  const agency = agencyRepository.create({
    name: companyName,
    oib,
    contactEmail,
    contactPerson,
    legalEntityType,
  });

  agencyRepository.addMember({
    agencyId: agency.id,
    userId,
  });

  return getMembershipForUser(userId);
}

module.exports = {
  toPublicAgency,
  getMembershipForUser,
  registerAgencyForUser,
};
