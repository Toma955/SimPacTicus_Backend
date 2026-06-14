module.exports = {
  // MVP: in-memory / stub; produkcija: Redis
  driver: process.env.REDIS_DRIVER || 'memory',
  url: process.env.REDIS_URL || 'redis://localhost:6379',
  keyPrefix: process.env.REDIS_PREFIX || 'ugovorapp:',
};
