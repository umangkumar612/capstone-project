import express from 'express';
import Annotation from '../models/Annotation.js';
import { auth, requireRoles } from '../middleware/auth.js';

const router = express.Router();

router.post('/:imageId', auth, requireRoles('doctor'), async (req, res) => {
  try {
    const { annotations } = req.body;
    const doc = await Annotation.create({ imageId: req.params.imageId, doctorId: req.user.id, annotations });
    return res.json(doc);
  } catch (e) {
    return res.status(500).json({ message: 'Failed to save annotation' });
  }
});

router.get('/:imageId', auth, async (req, res) => {
  const list = await Annotation.find({ imageId: req.params.imageId }).sort({ createdAt: -1 });
  return res.json(list);
});

export default router;
