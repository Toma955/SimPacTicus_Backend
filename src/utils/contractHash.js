const crypto = require('crypto');

function sortKeysDeep(value) {
  if (Array.isArray(value)) {
    return value.map(sortKeysDeep);
  }
  if (value && typeof value === 'object') {
    return Object.keys(value)
      .sort()
      .reduce((acc, key) => {
        acc[key] = sortKeysDeep(value[key]);
        return acc;
      }, {});
  }
  return value;
}

function buildCanonicalJson(payload) {
  return JSON.stringify(sortKeysDeep(payload));
}

function computeDocumentHash(canonicalPayload) {
  const canonicalJson = buildCanonicalJson(canonicalPayload);
  const hash = crypto.createHash('sha256').update(canonicalJson, 'utf8').digest('hex');
  return {
    algorithm: 'SHA-256',
    canonicalJson,
    hash: `sha256:${hash}`,
  };
}

module.exports = {
  buildCanonicalJson,
  computeDocumentHash,
};
