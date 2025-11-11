import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function ensureDirs() {
  const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../../uploads');
  const reportDir = process.env.REPORTS_DIR || path.join(__dirname, '../../reports');
  if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
  if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
}

export function fileToDataUrl(filePath, mime) {
  const data = fs.readFileSync(filePath);
  const base64 = Buffer.from(data).toString('base64');
  return `data:${mime};base64,${base64}`;
}
