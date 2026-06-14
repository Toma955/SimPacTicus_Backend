const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const storageConfig = require('../config/storage');

function ensureUploadRoot() {
  const root = path.resolve(process.cwd(), storageConfig.local.root);
  if (!fs.existsSync(root)) {
    fs.mkdirSync(root, { recursive: true });
  }
  return root;
}

function sanitizeFilename(name) {
  return String(name || 'file')
    .replace(/[^\w.\-() ]+/g, '_')
    .slice(0, 120);
}

function buildStorageKey({ ownerId, category, originalName }) {
  const safeName = sanitizeFilename(originalName);
  const unique = crypto.randomUUID();
  return `objects/${ownerId}/${category}/${unique}-${safeName}`;
}

function saveLocalFile({ buffer, storageKey }) {
  const root = ensureUploadRoot();
  const absolutePath = path.join(root, storageKey);
  fs.mkdirSync(path.dirname(absolutePath), { recursive: true });
  fs.writeFileSync(absolutePath, buffer);
  return absolutePath;
}

function buildPublicUrl(storageKey) {
  const base = storageConfig.local.publicUrl.replace(/\/$/, '');
  return `${base}/${storageKey.split('/').map(encodeURIComponent).join('/')}`;
}

function resolveLocalPath(storageKey) {
  const root = ensureUploadRoot();
  const absolutePath = path.join(root, storageKey);
  if (!absolutePath.startsWith(root)) {
    throw new Error('Neispravan storage key.');
  }
  return absolutePath;
}

module.exports = {
  ensureUploadRoot,
  buildStorageKey,
  saveLocalFile,
  buildPublicUrl,
  resolveLocalPath,
};
