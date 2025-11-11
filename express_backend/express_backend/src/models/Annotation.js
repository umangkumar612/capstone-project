import mongoose from 'mongoose';

const annotationSchema = new mongoose.Schema({
  imageId: { type: mongoose.Schema.Types.ObjectId, ref: 'Image', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  annotations: [
    {
      x: Number,
      y: Number,
      width: Number,
      height: Number,
      label: String,
      note: String
    }
  ],
  createdAt: { type: Date, default: Date.now }
});

export default mongoose.model('Annotation', annotationSchema);
