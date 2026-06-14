const { getDb } = require('../db/init');

function findAcceptance(userId, termsId, termsVersion) {
  const db = getDb();
  return db.prepare(`
    SELECT *
    FROM user_terms_acceptances
    WHERE user_id = ? AND terms_id = ? AND terms_version = ?
  `).get(userId, termsId, termsVersion);
}

function findLatestAcceptance(userId, termsId) {
  const db = getDb();
  return db.prepare(`
    SELECT *
    FROM user_terms_acceptances
    WHERE user_id = ? AND terms_id = ?
    ORDER BY accepted_at DESC
    LIMIT 1
  `).get(userId, termsId);
}

function listAcceptancesForUser(userId) {
  const db = getDb();
  return db.prepare(`
    SELECT *
    FROM user_terms_acceptances
    WHERE user_id = ?
    ORDER BY accepted_at DESC
  `).all(userId);
}

function createAcceptance({ userId, termsId, termsVersion, userAgent = null }) {
  const db = getDb();
  const existing = findAcceptance(userId, termsId, termsVersion);
  if (existing) return existing;

  const result = db.prepare(`
    INSERT INTO user_terms_acceptances (user_id, terms_id, terms_version, user_agent)
    VALUES (?, ?, ?, ?)
  `).run(userId, termsId, termsVersion, userAgent);

  return db.prepare('SELECT * FROM user_terms_acceptances WHERE id = ?').get(result.lastInsertRowid);
}

function mapAcceptance(row) {
  if (!row) return null;
  return {
    termsId: row.terms_id,
    termsVersion: row.terms_version,
    acceptedAt: row.accepted_at,
  };
}

module.exports = {
  findAcceptance,
  findLatestAcceptance,
  listAcceptancesForUser,
  createAcceptance,
  mapAcceptance,
};
