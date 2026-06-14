const path = require('path');

module.exports = {
  port: process.env.PORT || 3001,
  jwtSecret: process.env.JWT_SECRET || 'dev-secret-promijeni-u-produkciji',
  jwtExpiresIn: '7d',
  env: process.env.NODE_ENV || 'development',

  // MVP: SQLite (Core DB lokalno)
  // Produkcija: PostgreSQL
  dbPath: process.env.DB_PATH || path.join(__dirname, '../../data/app.db'),
};
