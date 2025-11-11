import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

export async function generateReportPDF({
  imagePath,
  patient,
  doctor,
  findings,
  disclaimer
}) {
  const outDir = process.env.REPORTS_DIR || path.join(process.cwd(), 'reports');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  const fileName = `report_${Date.now()}.pdf`;
  const outPath = path.join(outDir, fileName);

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 40 });
    const stream = fs.createWriteStream(outPath);
    doc.pipe(stream);

    doc.fontSize(20).text('Medical Imaging Analysis Report', { align: 'center' });
    doc.moveDown();

    doc.fontSize(12).text(`Patient: ${patient?.name || patient || 'N/A'}`);
    doc.text(`Doctor: ${doctor?.name || doctor || 'N/A'}`);
    doc.text(`Date: ${new Date().toLocaleString()}`);
    doc.moveDown();

    if (fs.existsSync(imagePath)) {
      try {
        doc.text('Image:');
        doc.image(imagePath, { fit: [500, 400], align: 'center' });
        doc.moveDown();
      } catch {}
    }

    doc.text('AI Findings:', { underline: true });
    findings?.forEach((f, idx) => {
      doc.moveDown(0.3);
      doc.text(`${idx + 1}. ${f.label}  (confidence: ${(f.confidence * 100).toFixed(1)}%)`);
      if (f.bbox) {
        doc.text(`   bbox: x=${f.bbox.x.toFixed(2)}, y=${f.bbox.y.toFixed(2)}, w=${f.bbox.width.toFixed(2)}, h=${f.bbox.height.toFixed(2)}`);
      }
    });

    if (disclaimer) {
      doc.moveDown();
      doc.fontSize(10).fillColor('#666').text(disclaimer);
    }

    doc.end();

    stream.on('finish', () => resolve({ path: outPath, fileName }));
    stream.on('error', reject);
  });
}
