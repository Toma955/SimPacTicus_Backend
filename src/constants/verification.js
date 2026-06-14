const VERIFICATION_STATUS = {
  DRAFT: 'draft',
  PENDING: 'pending_verification',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

/** Map legacy DB vrijednosti na frontend/API format */
function normalizeVerificationStatus(status) {
  switch (status) {
    case 'verified':
    case 'approved':
      return VERIFICATION_STATUS.APPROVED;
    case 'pending':
    case 'in_review':
    case 'pending_verification':
      return VERIFICATION_STATUS.PENDING;
    case 'rejected':
      return VERIFICATION_STATUS.REJECTED;
    case 'draft':
      return VERIFICATION_STATUS.DRAFT;
    default:
      return VERIFICATION_STATUS.PENDING;
  }
}

module.exports = { VERIFICATION_STATUS, normalizeVerificationStatus };
