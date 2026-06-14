const contractTemplateService = require('../services/contractTemplate.service');
const contractTemplatePdfService = require('../services/contractTemplatePdf.service');
const { getTermsAudienceForRole } = require('../constants/platformTerms');

function listTemplates(req, res, next) {
  try {
    res.json({ templates: contractTemplateService.listTemplates() });
  } catch (err) {
    next(err);
  }
}

function getTemplate(req, res, next) {
  try {
    const variant = resolveVariant(req);
    const template = contractTemplateService.getTemplate(req.params.typeId, { variant });
    res.json({ template });
  } catch (err) {
    next(err);
  }
}

function previewTemplate(req, res, next) {
  try {
    const variant = resolveVariant(req);
    const base = contractTemplateService.getTemplate(req.params.typeId, { variant });
    const template = contractTemplateService.applyVariablesToTemplate(base, req.body?.variables || {});
    res.json({ template });
  } catch (err) {
    next(err);
  }
}

async function getTemplatePdf(req, res, next) {
  try {
    const variant = resolveVariant(req);
    const base = contractTemplateService.getTemplate(req.params.typeId, { variant });
    const variables = req.method === 'POST' ? req.body?.variables || {} : {};
    const template = contractTemplateService.applyVariablesToTemplate(base, variables);

    const pdfBuffer = await contractTemplatePdfService.buildContractTemplatePdf(template, {
      signatureMeta: req.body?.signatureMeta || {},
    });

    const filename = `${req.params.typeId}${variant ? `-${variant}` : ''}.pdf`;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}

function resolveVariant(req) {
  if (req.params.typeId !== 'platform') {
    return req.query.variant || null;
  }

  return req.query.variant || getTermsAudienceForRole(req.user?.role) || 'iznajmljivac';
}

module.exports = {
  listTemplates,
  getTemplate,
  previewTemplate,
  getTemplatePdf,
};
