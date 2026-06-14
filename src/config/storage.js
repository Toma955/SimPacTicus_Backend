module.exports = {
  // MVP: lokalni filesystem; produkcija: S3-compatible (MinIO, AWS S3, R2...)
  driver: process.env.STORAGE_DRIVER || 'local',
  local: {
    root: process.env.STORAGE_LOCAL_PATH || 'data/uploads',
    publicUrl: process.env.STORAGE_LOCAL_URL || '/uploads',
  },
  s3: {
    endpoint: process.env.S3_ENDPOINT || '',
    bucket: process.env.S3_BUCKET || '',
    region: process.env.S3_REGION || 'eu-central-1',
    accessKey: process.env.S3_ACCESS_KEY || '',
    secretKey: process.env.S3_SECRET_KEY || '',
  },
};
