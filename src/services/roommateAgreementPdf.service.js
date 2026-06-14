const PDFDocument = require('pdfkit');
const path = require('path');
const {
  ROOMMATE_AGREEMENT_VERSION,
  TEMPLATE_SECTIONS,
} = require('../constants/roommateAgreement');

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

function buildRoommateAgreementPdf({ agreement, holder }) {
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
      .text(`Cimerski ugovor · v${ROOMMATE_AGREEMENT_VERSION}`, { align: 'center' });
    doc.moveDown(1);
    doc.fillColor('#000000');

    writeParagraph(doc, `Stan: ${agreement.objectName}`);
    writeParagraph(
      doc,
      `Trajanje: ${formatHrDate(agreement.startsAt)}${
        agreement.endsAt ? ` — ${formatHrDate(agreement.endsAt)}` : ' — dok traje zajedničko stanovanje'
      }`
    );
    writeParagraph(
      doc,
      agreement.rentSplit
        ? `Podjela troškova: ${agreement.rentSplit}`
        : 'Podjela troškova: prema dogovoru među cimerima.'
    );

    doc.font('bold').fontSize(11).text('Sudionici');
    doc.moveDown(0.3);
    agreement.participants.forEach((participant) => {
      const share =
        participant.sharePercent != null ? ` · udio ${participant.sharePercent}%` : '';
      writeParagraph(
        doc,
        `• ${participant.name} — ${participant.roleLabel}${share}`
      );
    });
    doc.moveDown(0.4);

    TEMPLATE_SECTIONS.forEach((section) => {
      doc.font('bold').fontSize(11).text(section.title);
      doc.moveDown(0.25);
      section.paragraphs.forEach((paragraph) => writeParagraph(doc, paragraph));
      doc.moveDown(0.3);
    });

    doc.font('bold').fontSize(11).text('7. Dogovorena pravila');
    doc.moveDown(0.25);
    writeParagraph(doc, agreement.rulesSummary);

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
      .strokeColor('#7c3aed')
      .lineWidth(1.5)
      .roundedRect(boxX, boxY, boxWidth, boxHeight, 8)
      .stroke();

    doc
      .font('bold')
      .fontSize(10)
      .fillColor('#7c3aed')
      .text('POTPIS NOSITELJA SPORAZUMA', boxX + 16, boxY + 12);

    doc
      .font('regular')
      .fontSize(10)
      .fillColor('#000000')
      .text(`Potpisnik: ${holder.fullName}`, boxX + 16, boxY + 30)
      .text(`Email: ${holder.email}`, boxX + 16, boxY + 46)
      .text(`Datum: ${formatHrDate(agreement.signedAt)}`, boxX + 16, boxY + 62)
      .text('Cimerski ugovor sklopljen putem SimPacTicus.', boxX + 16, boxY + 78, {
        width: boxWidth - 32,
      });

    doc.end();
  });
}

module.exports = {
  buildRoommateAgreementPdf,
};
