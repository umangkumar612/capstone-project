import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Image from '../models/Image.js';
import { auth, requireRoles } from '../middleware/auth.js';
import { emitToUser } from '../socket.js';
import { analyzeMedicalImage } from '../services/openai.js';
import { fileToDataUrl, ensureDirs } from '../utils/storage.js';

ensureDirs();

const router = express.Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, process.env.UPLOAD_DIR || 'uploads'),
  filename: (_req, file, cb) => {
    const ts = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `${ts}_${Math.random().toString(36).slice(2)}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Invalid file type'));
  }
});

// Upload image
router.post('/upload', auth, requireRoles('doctor'), upload.single('file'), async (req, res) => {
  try {
    const { patientId } = req.body;
    if (!patientId) return res.status(400).json({ message: 'patientId is required' });

    const doc = await Image.create({
      patientId,
      doctorId: req.user.id,
      filePath: req.file.path,
      fileType: req.file.mimetype,
      status: 'uploaded'
    });

    emitToUser(patientId, 'inferenceUpdate', { status: 'uploaded', imageId: doc._id });

    return res.json({ id: doc._id, filePath: doc.filePath, status: doc.status });
  } catch (e) {
    return res.status(500).json({ message: 'Upload failed' });
  }
});

// Trigger AI analysis
router.post('/:id/analyze', auth, requireRoles('doctor'), async (req, res) => {
  try {
    const img = await Image.findById(req.params.id);
    if (!img) return res.status(404).json({ message: 'Not found' });

    img.status = 'processing';
    await img.save();

    emitToUser(String(img.patientId), 'inferenceUpdate', { status: 'processing', imageId: img._id });

    const dataUrl = fileToDataUrl(img.filePath, img.fileType);
    const result = await analyzeMedicalImage({ dataUrl, prompt: req.body?.prompt, wantBBoxes: true });

    img.status = 'completed';
    img.aiResult = result;
    await img.save();

    emitToUser(String(img.patientId), 'inferenceUpdate', { status: 'completed', imageId: img._id, result });

    return res.json({ status: 'completed', result });
  } catch (e) {
    return res.status(500).json({ message: 'Analysis failed' });
  }
});

// List images (role-based)
router.get('/', auth, async (req, res) => {
  const filter = {};
  if (req.user.role === 'patient') filter.patientId = req.user.id;
  if (req.user.role === 'doctor') filter.doctorId = req.user.id;
  const items = await Image.find(filter).sort({ uploadDate: -1 });
  return res.json(items);
});

// Get one
router.get('/:id', auth, async (req, res) => {
  const img = await Image.findById(req.params.id);
  if (!img) return res.status(404).json({ message: 'Not found' });
  return res.json(img);
});

export default router;
