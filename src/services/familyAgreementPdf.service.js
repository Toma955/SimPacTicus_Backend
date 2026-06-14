const PDFDocument = require('pdfkit');
const path = require('path');
const {
  FAMILY_AGREEMENT_VERSION,
  FAMILY_MEMBER_ROLE_LABELS,
  LIGHT_TEMPLATE_SECTIONS,
} = require('../constants/familyAgreement');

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
  return new Date(dateStr).toLocaleDateString('hr-HR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function writeParagraph(doc, text) {
  doc.font('regular').fontSize(10).text(text, { align: 'justify', lineGap: 3 });
  doc.moveDown(0.5);
}

function buildFamilyAgreementPdf({ agreement, landlord }) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56, bufferPages: true });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.registerFont('regular', FONT_REGULAR);
    doc.registerFont('bold', FONT_BOLD);

    doc.font('bold').fontSize(15).text(agreement.title, { align: 'center' });
    doc.moveDown(0.3);
    doc
      .font('regular')
      .fontSize(9)
      .fillColor('#666666')
      .text(`Light verzija · v${FAMILY_AGREEMENT_VERSION}`, { align: 'center' });
    doc.moveDown(1);
    doc.fillColor('#000000');

    writeParagraph(doc, `Stan / objekt: ${agreement.propertyLabel}`);
    writeParagraph(
      doc,
      `Trajanje: ${formatHrDate(agreement.startsAt)}${
        agreement.endsAt ? ` — ${formatHrDate(agreement.endsAt)}` : ' — neodređeno'
      }`
    );
    writeParagraph(
      doc,
      agreement.monthlyContribution != null
        ? `Dogovoreni mjesečni doprinos: ${agreement.monthlyContribution.toFixed(2)} EUR`
        : 'Mjesečni doprinos: nije unesen — stranke dogovaraju naknadno.'
    );

    doc.font('bold').fontSize(11).text('Članovi obitelji');
    doc.moveDown(0.3);
    agreement.members.forEach((member) => {
      writeParagraph(
        doc,
        `• ${member.fullName} — ${FAMILY_MEMBER_ROLE_LABELS[member.role] || member.role}`
      );
    });
    doc.moveDown(0.4);

    LIGHT_TEMPLATE_SECTIONS.forEach((section) => {
      doc.font('bold').fontSize(11).text(section.title);
      doc.moveDown(0.25);
      section.paragraphs.forEach((paragraph) => writeParagraph(doc, paragraph));
      doc.moveDown(0.3);
    });

    doc.font('bold').fontSize(11).text('7. Dogovoreni kućni red');
    doc.moveDown(0.25);
    writeParagraph(doc, agreement.houseRules);

    if (agreement.notes) {
      doc.font('bold').fontSize(11).text('8. Napomena');
      doc.moveDown(0.25);
      writeParagraph(doc, agreement.notes);
    }

    const boxWidth = doc.page.width - doc.page.margins.left * 2;
    const boxHeight = 96;
    if (doc.y + boxHeight + 24 > doc.page.height - doc.page.margins.bottom) {
      doc.addPage();
    }

    const boxX = doc.page.margins.left;
    const boxY = doc.y + 8;
    doc
      .strokeColor('#2563eb')
      .lineWidth(1.5)
      .roundedRect(boxX, boxY, boxWidth, boxHeight, 8)
      .stroke();

    doc
      .font('bold')
      .fontSize(10)
      .fillColor('#2563eb')
      .text('POTPIS DOMĆINA (LIGHT)', boxX + 16, boxY + 12);

    doc
      .font('regular')
      .fontSize(10)
      .fillColor('#000000')
      .text(`Potpisnik: ${landlord.fullName}`, boxX + 16, boxY + 30)
      .text(`Email: ${landlord.email}`, boxX + 16, boxY + 46)
      .text(`Datum: ${formatHrDate(agreement.signedAt)}`, boxX + 16, boxY + 62)
      .text('Obiteljski ugovor sklopljen u light verziji putem SimPacTicus.', boxX + 16, boxY + 78, {
        width: boxWidth - 32,
      });

    doc.end();
  });
}

module.exports = {
  buildFamilyAgreementPdf,
};
