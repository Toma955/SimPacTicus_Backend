const jwt = require('jsonwebtoken');
const config = require('../config');
const userRepository = require('../repositories/user.repository');

function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Niste prijavljeni.' });
  }

  try {
    const token = header.slice(7);
    const payload = jwt.verify(token, config.jwtSecret);
    const user = userRepository.findById(payload.sub);

    if (!user) {
      return res.status(401).json({ error: 'Korisnik nije pronađen.' });
    }

    req.user = userRepository.toPublicUser(user);
    req.internalUserId = user.id;
    next();
  } catch {
    return res.status(401).json({ error: 'Neispravan ili istekao token.' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Nemate ovlasti za ovu akciju.' });
    }
    next();
  };
}

function requirePermission(...permissions) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Niste prijavljeni.' });
    }

    const hasAny = permissions.some((p) => req.user.permissions.includes(p));
    if (!hasAny) {
      return res.status(403).json({ error: 'Nemate ovlasti za ovu akciju.' });
    }
    next();
  };
}

module.exports = { authenticate, requireRole, requirePermission };
