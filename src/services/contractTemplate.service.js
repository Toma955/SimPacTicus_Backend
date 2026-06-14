const fs = require('fs');
const path = require('path');
const { CONTRACT_TYPES } = require('../constants/contractTypes');

const TEMPLATES_ROOT = path.join(__dirname, '../../contracts/templates');

function readJson(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

function getManifest() {
  return readJson(path.join(TEMPLATES_ROOT, 'manifest.json'));
}

function listTemplates() {
  const manifest = getManifest();
  return manifest.templates.map((entry) => ({
    id: entry.id,
    label: entry.label,
    hasVariants: !!entry.hasVariants,
    variantKeys: entry.variantKeys || [],
    version: manifest.version,
  }));
}

function resolveTemplatePath(templateId) {
  const manifest = getManifest();
  const entry = manifest.templates.find((item) => item.id === templateId);
  if (!entry) return null;
  return path.join(TEMPLATES_ROOT, entry.file);
}

function isKnownTemplateId(templateId) {
  return Object.values(CONTRACT_TYPES).includes(templateId);
}

function normalizeArticles(articles = []) {
  return articles.map((article) => ({
    id: article.id,
    number: article.number,
    title: article.title,
    paragraphs: article.paragraphs || [],
    subsections: (article.subsections || []).map((subsection) => ({
      id: subsection.id,
      number: subsection.number,
      title: subsection.title,
      paragraphs: subsection.paragraphs || [],
      items: subsection.items || [],
    })),
  }));
}

function resolveVariant(template, variant) {
  if (!template.hasVariants) {
    return {
      title: template.title,
      subtitle: template.subtitle || null,
      effectiveDate: template.effectiveDate || null,
      articles: normalizeArticles(template.articles),
    };
  }

  const variantKey = variant || 'iznajmljivac';
  const variantData = template.variants?.[variantKey];
  if (!variantData) {
    const error = new Error(`Varijanta predloška "${variantKey}" ne postoji.`);
    error.status = 404;
    throw error;
  }

  return {
    title: variantData.title,
    subtitle: variantData.subtitle || null,
    effectiveDate: variantData.effectiveDate || null,
    variant: variantKey,
    articles: normalizeArticles(variantData.articles),
  };
}

function getTemplate(templateId, { variant } = {}) {
  if (!isKnownTemplateId(templateId)) {
    const error = new Error('Nepoznat tip ugovora.');
    error.status = 404;
    throw error;
  }

  const filePath = resolveTemplatePath(templateId);
  if (!filePath || !fs.existsSync(filePath)) {
    const error = new Error('Predložak ugovora nije pronađen.');
    error.status = 404;
    throw error;
  }

  const template = readJson(filePath);
  const resolved = resolveVariant(template, variant);

  return {
    id: template.id,
    version: template.version,
    kind: template.kind || null,
    locale: template.locale || 'hr-HR',
    hasVariants: !!template.hasVariants,
    variant: resolved.variant || null,
    status: template.status || null,
    provider: template.provider || null,
    title: resolved.title,
    subtitle: resolved.subtitle,
    effectiveDate: resolved.effectiveDate,
    articles: resolved.articles,
    variables: template.variables || [],
    signatureBlocks: template.signatureBlocks || [],
  };
}

function interpolateText(text, variables = {}) {
  if (!text) return text;
  return String(text).replace(/\{\{(\w+)\}\}/g, (_, key) => {
    const value = variables[key];
    if (value === undefined || value === null || value === '') {
      return `[${key}]`;
    }
    return String(value);
  });
}

function applyVariablesToTemplate(template, variables = {}) {
  const normalizedVariables = { ...variables };

  Object.keys(normalizedVariables).forEach((key) => {
    const value = normalizedVariables[key];
    if (value && /^\d{4}-\d{2}-\d{2}/.test(String(value))) {
      normalizedVariables[key] = new Date(`${String(value).slice(0, 10)}T12:00:00`).toLocaleDateString(
        'hr-HR',
        { day: 'numeric', month: 'long', year: 'numeric' }
      );
    }
  });

  const mapBlock = (block) => ({
    ...block,
    paragraphs: (block.paragraphs || []).map((p) => interpolateText(p, normalizedVariables)),
    items: (block.items || []).map((item) => interpolateText(item, normalizedVariables)),
    subsections: (block.subsections || []).map(mapBlock),
  });

  return {
    ...template,
    articles: template.articles.map(mapBlock),
  };
}

module.exports = {
  TEMPLATES_ROOT,
  listTemplates,
  getTemplate,
  applyVariablesToTemplate,
  interpolateText,
};
