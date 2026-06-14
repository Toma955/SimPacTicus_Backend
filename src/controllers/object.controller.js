const objectService = require('../services/object.service');

function listMine(req, res, next) {
  try {
    const objects = objectService.listMine(req.user, req.internalUserId);
    res.json({ objects });
  } catch (err) {
    next(err);
  }
}

function create(req, res, next) {
  try {
    const object = objectService.createObject(req.user, req.internalUserId, req.body);
    res.status(201).json({ object });
  } catch (err) {
    next(err);
  }
}

function getOne(req, res, next) {
  try {
    const object = objectService.getObject(req.user, req.params.publicId);
    res.json({ object });
  } catch (err) {
    next(err);
  }
}

function remove(req, res, next) {
  try {
    const result = objectService.removeObject(req.user, req.internalUserId, req.params.publicId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { listMine, create, getOne, remove };
