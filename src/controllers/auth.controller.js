const authService = require('../services/auth.service');

function register(req, res, next) {
  try {
    const result = authService.register(req.body);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

function login(req, res, next) {
  try {
    const result = authService.login(req.body);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

function me(req, res, next) {
  try {
    const user = authService.getProfile(req.internalUserId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

function providers(req, res) {
  const { AUTH_PROVIDERS } = require('../constants/authProviders');
  res.json({ providers: AUTH_PROVIDERS });
}

module.exports = { register, login, me, providers };
