const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { PUBLIC_REGISTER_ROLES, ROLES } = require('../constants/roles');
const { getDb } = require('../db/init');
const userRepository = require('../repositories/user.repository');
const agencyService = require('./agency.service');
const termsService = require('./terms.service');
const { validateOib } = require('../utils/oib');
const { isValidLegalEntityType } = require('../constants/legalEntityTypes');

function signToken(user) {
  return jwt.sign(
    { sub: user.id, role: user.role },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
}

const PRIVATE_REGISTER_ROLES = [ROLES.IZNAJMLJIVAC, ROLES.KORISNIK];
const ALLOWED_GENDERS = ['female', 'male'];

function validateDateOfBirth(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return 'Datum rođenja nije ispravan.';
  }

  const date = new Date(`${value}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return 'Datum rođenja nije ispravan.';
  }

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  if (date > today) {
    return 'Datum rođenja ne može biti u budućnosti.';
  }

  const minAgeDate = new Date(today);
  minAgeDate.setFullYear(minAgeDate.getFullYear() - 18);
  if (date > minAgeDate) {
    return 'Moraš imati najmanje 18 godina.';
  }

  return null;
}

function attachAgencyToPublicUser(publicUser, internalUserId) {
  if (publicUser.role !== ROLES.AGENT) {
    return publicUser;
  }

  return {
    ...publicUser,
    agency: agencyService.getMembershipForUser(internalUserId),
  };
}

function toAuthUser(userRow, internalUserId) {
  const publicUser = termsService.attachTermsToUser(
    userRepository.toPublicUser(userRow),
    internalUserId
  );
  return attachAgencyToPublicUser(publicUser, internalUserId);
}

function register({
  email,
  password,
  fullName,
  role,
  oib,
  gender,
  dateOfBirth,
  companyName,
  contactPerson,
  legalEntityType,
}) {
  if (!email || !password || !fullName || !role) {
    const error = new Error('Sva polja su obavezna.');
    error.status = 400;
    throw error;
  }

  if (!PUBLIC_REGISTER_ROLES.includes(role)) {
    const error = new Error('Registracija nije dozvoljena za ovu ulogu.');
    error.status = 400;
    throw error;
  }

  if (password.length < 6) {
    const error = new Error('Lozinka mora imati najmanje 6 znakova.');
    error.status = 400;
    throw error;
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedFullName = fullName.trim();

  let normalizedOib = null;
  let normalizedGender = null;
  let normalizedDateOfBirth = null;
  let normalizedCompanyName = null;
  let normalizedContactPerson = null;
  let normalizedLegalEntityType = null;

  if (PRIVATE_REGISTER_ROLES.includes(role)) {
    const oibResult = validateOib(oib);
    normalizedOib = oibResult.valid ? oibResult.oib : null;
    if (oib && !oibResult.valid) {
      const error = new Error(oibResult.error);
      error.status = 400;
      throw error;
    }

    if (!gender || !ALLOWED_GENDERS.includes(gender)) {
      const error = new Error('Odaberi spol pri rođenju.');
      error.status = 400;
      throw error;
    }

    const dobError = validateDateOfBirth(String(dateOfBirth || '').trim());
    if (dobError) {
      const error = new Error(dobError);
      error.status = 400;
      throw error;
    }

    normalizedGender = gender;
    normalizedDateOfBirth = String(dateOfBirth).trim();
  }

  if (role === ROLES.AGENT) {
    normalizedCompanyName = String(companyName || '').trim();
    normalizedContactPerson = String(contactPerson || normalizedFullName).trim();

    if (!normalizedCompanyName) {
      const error = new Error('Naziv poslovnog subjekta je obavezan.');
      error.status = 400;
      throw error;
    }

    if (!normalizedContactPerson) {
      const error = new Error('Odgovorna osoba je obavezna.');
      error.status = 400;
      throw error;
    }

    normalizedLegalEntityType = String(legalEntityType || '').trim();
    if (!isValidLegalEntityType(normalizedLegalEntityType)) {
      const error = new Error('Odaberi tip pravne osobe.');
      error.status = 400;
      throw error;
    }

    const oibResult = validateOib(oib);
    if (!oibResult.valid) {
      const error = new Error(oibResult.error || 'OIB poslovnog subjekta nije ispravan.');
      error.status = 400;
      throw error;
    }
    normalizedOib = oibResult.oib;
  }

  const existing = userRepository.findByEmail(normalizedEmail);
  if (existing) {
    const error = new Error('Email je već registriran.');
    error.status = 409;
    throw error;
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const db = getDb();

  const registerTransaction = db.transaction(() => {
    const user = userRepository.create({
      email: normalizedEmail,
      passwordHash,
      fullName: role === ROLES.AGENT ? normalizedContactPerson : normalizedFullName,
      role,
      oib: role === ROLES.AGENT ? null : normalizedOib,
      gender: normalizedGender,
      dateOfBirth: normalizedDateOfBirth,
    });

    if (role === ROLES.AGENT) {
      agencyService.registerAgencyForUser(user.id, {
        companyName: normalizedCompanyName,
        contactPerson: normalizedContactPerson,
        oib: normalizedOib,
        contactEmail: normalizedEmail,
        legalEntityType: normalizedLegalEntityType,
      });
    }

    return user;
  });

  const user = registerTransaction();
  const token = signToken(user);
  const publicUser = toAuthUser(user, user.id);

  return { user: publicUser, token };
}

function login({ email, password }) {
  if (!email || !password) {
    const error = new Error('Email i lozinka su obavezni.');
    error.status = 400;
    throw error;
  }

  const user = userRepository.findByEmail(email.toLowerCase().trim());
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    const error = new Error('Neispravan email ili lozinka.');
    error.status = 401;
    throw error;
  }

  const token = signToken(user);
  const publicUser = toAuthUser(user, user.id);
  return { user: publicUser, token };
}

function getProfile(internalUserId) {
  const user = userRepository.findById(internalUserId);
  if (!user) {
    const error = new Error('Korisnik nije pronađen.');
    error.status = 404;
    throw error;
  }

  return toAuthUser(user, internalUserId);
}

module.exports = { register, login, getProfile, signToken };
