const path = require('path');

const FONT_REGULAR = path.join(
  path.dirname(require.resolve('dejavu-fonts-ttf/package.json')),
  'ttf/DejaVuSans.ttf'
);

const FONT_BOLD = path.join(
  path.dirname(require.resolve('dejavu-fonts-ttf/package.json')),
  'ttf/DejaVuSans-Bold.ttf'
);

function registerPdfFonts(doc) {
  doc.registerFont('regular', FONT_REGULAR);
  doc.registerFont('bold', FONT_BOLD);
}

function formatHrDate(dateStr) {
  if (!dateStr || dateStr === '—' || dateStr.startsWith('{{')) return dateStr || '—';
  const date = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('hr-HR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

module.exports = {
  FONT_REGULAR,
  FONT_BOLD,
  registerPdfFonts,
  formatHrDate,
};
