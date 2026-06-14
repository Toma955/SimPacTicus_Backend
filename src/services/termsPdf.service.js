const PDFDocument = require('pdfkit');
const path = require('path');
const { getTermsForRole } = require('../constants/platformTerms');
const termsRepository = require('../repositories/terms.repository');

const FONT_REGULAR = path.join(
  path.dirname(require.resolve('dejavu-fonts-ttf/package.json')),
  'ttf/DejaVuSans.ttf'
);
const FONT_BOLD = path.join(
  path.dirname(require.resolve('dejavu-fonts-ttf/package.json')),
  'ttf/DejaVuSans-Bold.ttf'
);

function formatHrDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleString('hr-HR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function writeParagraph(doc, text, options = {}) {
  doc.font('regular').fontSize(options.size || 10).text(text, {
    align: options.align || 'justify',
    lineGap: options.lineGap ?? 3,
  });
  doc.moveDown(0.6);
}

function drawCertificationStamp(doc, user, acceptance) {
  const boxWidth = doc.page.width - doc.page.margins.left * 2;
  const boxHeight = 118;

  if (doc.y + boxHeight + 24 > doc.page.height - doc.page.margins.bottom) {
    doc.addPage();
  }

  const boxX = doc.page.margins.left;
  const boxY = doc.y + 8;

  doc
    .strokeColor('#1a7f37')
    .lineWidth(1.5)
    .roundedRect(boxX, boxY, boxWidth, boxHeight, 8)
    .stroke();

  doc
    .font('bold')
    .fontSize(11)
    .fillColor('#1a7f37')
    .text('DIGITALNO OVJEREN UGOVOR', boxX + 16, boxY + 14);

  doc
    .font('regular')
    .fontSize(10)
    .fillColor('#000000')
    .text(`Potpisnik: ${user.fullName}`, boxX + 16, boxY + 32)
    .text(`Email: ${user.email}`, boxX + 16, boxY + 48)
    .text(`Datum prihvaćanja: ${formatHrDate(acceptance.acceptedAt)}`, boxX + 16, boxY + 64)
    .text(`Verzija dokumenta: ${acceptance.termsVersion}`, boxX + 16, boxY + 80)
    .text(
      'Ovaj dokument potvrđuje prihvaćanje Ugovora o korištenju platforme SimPacTicus.',
      boxX + 16,
      boxY + 96,
      { width: boxWidth - 32 }
    );
}

function buildTermsPdf({ terms, user, acceptance }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56, bufferPages: true });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.registerFont('regular', FONT_REGULAR);
    doc.registerFont('bold', FONT_BOLD);

    doc.font('bold').fontSize(16).text(terms.title, { align: 'center' });
    doc.moveDown(0.4);

    if (terms.subtitle) {
      doc.font('regular').fontSize(10).fillColor('#444444').text(terms.subtitle, { align: 'center' });
      doc.moveDown(0.6);
    }

    doc
      .font('regular')
      .fontSize(9)
      .fillColor('#666666')
      .text(
        `Verzija ${terms.version} · na snazi od ${new Date(terms.effectiveDate).toLocaleDateString('hr-HR')}`,
        { align: 'center' }
      );
    doc.moveDown(1.2);
    doc.fillColor('#000000');

    terms.sections.forEach((section) => {
      doc.font('bold').fontSize(11).text(section.title);
      doc.moveDown(0.35);
      section.paragraphs.forEach((paragraph) => writeParagraph(doc, paragraph));
      doc.moveDown(0.4);
    });

    drawCertificationStamp(doc, user, acceptance);

    doc.end();
  });
}

function getTermsPdfForUser(user, internalUserId) {
  const terms = getTermsForRole(user.role);
  if (!terms) {
    const error = new Error('Ugovor nije definiran za ovu ulogu.');
    error.status = 404;
    throw error;
  }

  const acceptanceRow = termsRepository.findAcceptance(internalUserId, terms.id, terms.version);
  const acceptance = termsRepository.mapAcceptance(acceptanceRow);

  if (!acceptance) {
    const error = new Error('Ugovor još nije prihvaćen. Prihvati ga pri prvom pristupu platformi.');
    error.status = 403;
    throw error;
  }

  return buildTermsPdf({ terms, user, acceptance });
}

module.exports = {
  getTermsPdfForUser,
};
