import express from 'express';
import path from 'path';
import Image from '../models/Image.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { generateReportPDF } from '../services/pdf.js';

const router = express.Router();

router.get('/:imageId/pdf', auth, async (req, res) => {
  try {
    const img = await Image.findById(req.params.imageId);
    if (!img) return res.status(404).json({ message: 'Not found' });

    const patient = await User.findById(img.patientId).lean();
    const doctor = await User.findById(img.doctorId).lean();

    const pdf = await generateReportPDF({
      imagePath: img.filePath,
      patient,
      doctor,
      findings: img.aiResult?.findings || [],
      disclaimer: img.aiResult?.disclaimer
    });

    return res.sendFile(path.resolve(pdf.path));
  } catch (e) {
    return res.status(500).json({ message: 'Report generation failed' });
  }
});

export default router;
