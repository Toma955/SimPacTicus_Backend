const multer = require('multer');
const { ROLES } = require('../constants/roles');
const storageService = require('../services/storage.service');
const mediaRepository = require('../repositories/media.repository');

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter(req, file, cb) {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
      return;
    }
    cb(new Error('Dozvoljeni formati: PDF, JPG, PNG.'));
  },
});

function assertLandlord(user) {
  if (user.role !== ROLES.IZNAJMLJIVAC) {
    const error = new Error('Samo iznajmljivač može uploadati datoteke objekta.');
    error.status = 403;
    throw error;
  }
}

function uploadObjectFile(req, res, next) {
  upload.single('file')(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(Object.assign(new Error('Datoteka je prevelika (max 10 MB).'), { status: 400 }));
      }
      return next(Object.assign(new Error(err.message), { status: 400 }));
    }
    if (err) return next(Object.assign(err, { status: err.status || 400 }));
    return next();
  });
}

function createUpload(req, res, next) {
  try {
    assertLandlord(req.user);

    if (!req.file) {
      const error = new Error('Datoteka nije poslana.');
      error.status = 400;
      throw error;
    }

    const category = req.body.category === 'photo' ? 'photo' : 'document';
    const storageKey = storageService.buildStorageKey({
      ownerId: req.internalUserId,
      category,
      originalName: req.file.originalname,
    });

    storageService.saveLocalFile({
      buffer: req.file.buffer,
      storageKey,
    });

    const storageUrl = storageService.buildPublicUrl(storageKey);

    const media = mediaRepository.create({
      storageKey,
      storageUrl,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      ownerId: req.internalUserId,
      entityType: 'object',
      entityId: null,
      category,
    });

    res.status(201).json({
      file: {
        storageKey: media.storage_key,
        storageUrl: media.storage_url,
        name: req.file.originalname,
        size: req.file.size,
        mimeType: req.file.mimetype,
        uploadedAt: media.created_at,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  uploadObjectFile,
  createUpload,
};
