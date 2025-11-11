import mongoose from 'mongoose';

const imageSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filePath: { type: String, required: true },
  fileType: { type: String, required: true },
  uploadDate: { type: Date, default: Date.now },
  status: { type: String, enum: ['uploaded', 'processing', 'completed'], default: 'uploaded' },
  aiResult: { type: Object, default: null },
  heatmapPath: { type: String, default: null }
});

export default mongoose.model('Image', imageSchema);
