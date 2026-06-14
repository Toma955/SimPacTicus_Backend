module.exports = {
  // Backup nije zasebna baza — strategija replikacije/snapshotova
  coreDb: {
    enabled: process.env.BACKUP_CORE_ENABLED === 'true',
    schedule: process.env.BACKUP_CORE_SCHEDULE || '0 2 * * *',
    retentionDays: Number(process.env.BACKUP_CORE_RETENTION_DAYS || 30),
  },
  mediaStorage: {
    enabled: process.env.BACKUP_MEDIA_ENABLED === 'true',
    replicateRegion: process.env.BACKUP_MEDIA_REGION || '',
  },
  postgres: {
    pointInTimeRecovery: process.env.BACKUP_PITR_ENABLED === 'true',
  },
};
