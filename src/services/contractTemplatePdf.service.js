const PDFDocument = require('pdfkit');
const { registerPdfFonts, formatHrDate } = require('./pdf/pdfFonts');

function writeParagraph(doc, text, options = {}) {
  if (!text || !String(text).trim()) return;
  doc.font('regular').fontSize(options.size || 10).text(String(text), {
    align: options.align || 'justify',
    lineGap: options.lineGap ?? 3,
  });
  doc.moveDown(0.45);
}

function writeArticleHeading(doc, article) {
  const label =
    article.number == null
      ? article.title
      : `Članak ${article.number}. ${article.title}`;
  doc.font('bold').fontSize(11).text(label);
  doc.moveDown(0.25);
}

function writeSubsectionHeading(doc, subsection) {
  let label = subsection.title || '';
  if (subsection.number != null && subsection.number !== '') {
    label = subsection.title ? `${subsection.number} ${subsection.title}` : String(subsection.number);
  }
  if (!label) return;
  doc.font('bold').fontSize(10).text(label);
  doc.moveDown(0.2);
}

function writeBlock(doc, block) {
  (block.paragraphs || []).forEach((paragraph) => writeParagraph(doc, paragraph));

  (block.items || []).forEach((item) => {
    doc.font('regular').fontSize(10).text(`• ${item}`, { indent: 12, lineGap: 2 });
  });
  if (block.items?.length) doc.moveDown(0.35);

  (block.subsections || []).forEach((subsection) => {
    writeSubsectionHeading(doc, subsection);
    writeBlock(doc, subsection);
    doc.moveDown(0.15);
  });
}

function drawSignatureBlock(doc, block, meta = {}) {
  const boxWidth = doc.page.width - doc.page.margins.left * 2;
  const boxHeight = 88;

  if (doc.y + boxHeight + 24 > doc.page.height - doc.page.margins.bottom) {
    doc.addPage();
  }

  const boxX = doc.page.margins.left;
  const boxY = doc.y + 8;

  doc
    .strokeColor('#2563eb')
    .lineWidth(1.2)
    .roundedRect(boxX, boxY, boxWidth, boxHeight, 8)
    .stroke();

  doc
    .font('bold')
    .fontSize(10)
    .fillColor('#2563eb')
    .text(block.label.toUpperCase(), boxX + 16, boxY + 12);

  doc.font('regular').fontSize(10).fillColor('#000000');

  let y = boxY + 30;
  if (meta.signerName) {
    doc.text(`Potpisnik: ${meta.signerName}`, boxX + 16, y);
    y += 16;
  }
  if (meta.signerEmail) {
    doc.text(`Email: ${meta.signerEmail}`, boxX + 16, y);
    y += 16;
  }
  if (meta.signedAt) {
    doc.text(`Datum: ${formatHrDate(meta.signedAt)}`, boxX + 16, y);
    y += 16;
  }
  if (block.description) {
    doc.text(block.description, boxX + 16, y, { width: boxWidth - 32 });
  }

  doc.moveDown(2);
}

function buildContractTemplatePdf(template, { signatureMeta } = {}) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56, bufferPages: true });
    const chunks = [];

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    registerPdfFonts(doc);

    doc.font('bold').fontSize(15).text(template.title, { align: 'center' });
    doc.moveDown(0.3);

    if (template.subtitle) {
      doc
        .font('regular')
        .fontSize(9)
        .fillColor('#666666')
        .text(template.subtitle, { align: 'center' });
      doc.moveDown(0.2);
    }

    const metaLine = [
      template.version ? `v${template.version}` : null,
      template.effectiveDate ? `Na snazi od ${formatHrDate(template.effectiveDate)}` : null,
    ]
      .filter(Boolean)
      .join(' · ');

    if (metaLine) {
      doc.font('regular').fontSize(9).fillColor('#666666').text(metaLine, { align: 'center' });
    }

    doc.moveDown(1);
    doc.fillColor('#000000');

    template.articles.forEach((article, index) => {
      if (index > 0) doc.moveDown(0.25);
      writeArticleHeading(doc, article);
      writeBlock(doc, article);
      doc.moveDown(0.2);
    });

    if (template.signatureBlocks?.length) {
      template.signatureBlocks.forEach((block) => {
        drawSignatureBlock(doc, block, signatureMeta || {});
      });
    }

    doc.end();
  });
}

module.exports = {
  buildContractTemplatePdf,
};
