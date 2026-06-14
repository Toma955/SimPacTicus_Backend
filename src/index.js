const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const storageConfig = require('./config/storage');
const { getDb } = require('./db/init');
const authRoutes = require('./routes/auth.routes');
const healthRoutes = require('./routes/health.routes');
const systemRoutes = require('./routes/system.routes');
const contractRoutes = require('./routes/contracts.routes');
const objectRoutes = require('./routes/objects.routes');
const mediaRoutes = require('./routes/media.routes');
const contractAccessRoutes = require('./routes/contractAccess.routes');
const legalRoutes = require('./routes/legal.routes');
const familyAgreementRoutes = require('./routes/familyAgreement.routes');
const sporazumiRoutes = require('./routes/sporazumi.routes');
const posudbaStanaRoutes = require('./routes/posudbaStana.routes');
const catalogRoutes = require('./routes/catalog.routes');
const agencyRoutes = require('./routes/agency.routes');
const contractTemplateRoutes = require('./routes/contractTemplate.routes');
const errorHandler = require('./middleware/errorHandler');
const { ensureUploadRoot } = require('./services/storage.service');

getDb();
ensureUploadRoot();

const app = express();

app.use(cors());
app.use(express.json({ limit: '1mb' }));

const uploadRoot = path.resolve(process.cwd(), storageConfig.local.root);
app.use(storageConfig.local.publicUrl, express.static(uploadRoot));

app.get('/', (req, res) => {
  res.json({ message: 'Backend server radi!' });
});

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/system', systemRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/objects', objectRoutes);
app.use('/api/media', mediaRoutes);
app.use('/api/contract-access', contractAccessRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/family-agreements', familyAgreementRoutes);
app.use('/api/sporazumi', sporazumiRoutes);
app.use('/api/posudba-stana', posudbaStanaRoutes);
app.use('/api/catalog', catalogRoutes);
app.use('/api/agency', agencyRoutes);
app.use('/api/contract-templates', contractTemplateRoutes);

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Server pokrenut na http://localhost:${config.port}`);
});
