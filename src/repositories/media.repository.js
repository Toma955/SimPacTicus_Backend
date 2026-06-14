const { getDb } = require('../db/init');

function create({
  storageKey,
  storageUrl,
  mimeType,
  fileSize,
  ownerId,
  entityType = 'object',
  entityId = null,
  category,
}) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO media_files (
      storage_key, storage_url, mime_type, file_size,
      owner_id, entity_type, entity_id, category
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    storageKey,
    storageUrl,
    mimeType || null,
    fileSize ?? null,
    ownerId,
    entityType,
    entityId,
    category
  );

  return findById(result.lastInsertRowid);
}

function findById(id) {
  const db = getDb();
  return db.prepare('SELECT * FROM media_files WHERE id = ?').get(id);
}

function findByStorageKey(storageKey) {
  const db = getDb();
  return db.prepare('SELECT * FROM media_files WHERE storage_key = ?').get(storageKey);
}

module.exports = {
  create,
  findById,
  findByStorageKey,
};
