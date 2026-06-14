const config = require('./index');

module.exports = {
  // MVP koristi SQLite; produkcija prelazi na PostgreSQL
  driver: process.env.DB_DRIVER || 'sqlite',
  sqlite: {
    path: config.dbPath,
  },
  postgres: {
    url: process.env.DATABASE_URL || '',
    poolMin: Number(process.env.DB_POOL_MIN || 2),
    poolMax: Number(process.env.DB_POOL_MAX || 10),
  },
};
