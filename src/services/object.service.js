const { ROLES } = require('../constants/roles');
const objectRepository = require('../repositories/object.repository');
const { validateStanPayload } = require('../utils/stanValidation');

const MAX_OBJECTS_PER_OWNER = 10;

function assertLandlord(user) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    const error = new Error('Samo iznajmljivač može upravljati stanovima.');
    error.status = 403;
    throw error;
  }
}

function listMine(user, internalUserId) {
  assertLandlord(user);
  return objectRepository.findByOwnerId(internalUserId);
}

function createObject(user, internalUserId, payload) {
  assertLandlord(user);

  const validationError = validateStanPayload(payload);
  if (validationError) {
    const error = new Error(validationError);
    error.status = 400;
    throw error;
  }

  const count = objectRepository.countByOwnerId(internalUserId);

  if (count >= MAX_OBJECTS_PER_OWNER) {
    const error = new Error(`Maksimalno ${MAX_OBJECTS_PER_OWNER} stanova po korisniku.`);
    error.status = 409;
    throw error;
  }

  return objectRepository.create({
    ownerId: internalUserId,
    payload,
  });
}

function removeObject(user, internalUserId, publicId) {
  assertLandlord(user);
  const removed = objectRepository.removeByPublicId(publicId, internalUserId);

  if (!removed) {
    const error = new Error('Stan nije pronađen.');
    error.status = 404;
    throw error;
  }

  return { success: true };
}

function getObject(user, publicId) {
  const object = objectRepository.findByPublicId(publicId);
  if (!object) {
    const error = new Error('Stan nije pronađen.');
    error.status = 404;
    throw error;
  }

  if (user.role === ROLES.IZNAJMLJIVAC && object.ownerId !== user.publicId) {
    const error = new Error('Nemate pristup ovom stanu.');
    error.status = 403;
    throw error;
  }

  return object;
}

module.exports = {
  listMine,
  createObject,
  removeObject,
  getObject,
};
