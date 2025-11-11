import http from 'http';
import path from 'path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';
import { Server as SocketIOServer } from 'socket.io';

import authRoutes from './routes/auth.js';
import imageRoutes from './routes/images.js';
import annotationRoutes from './routes/annotations.js';
import reportRoutes from './routes/reports.js';

import { initSocket } from './socket.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: (process.env.CORS_ORIGINS || '').split(',').filter(Boolean) || '*'}
});
initSocket(io);

// MongoDB
mongoose.connect(process.env.MONGO_URL, { dbName: process.env.DB_NAME || undefined })
  .then(() => console.log('MongoDB connected'))
  .catch(err => { console.error('MongoDB connection error', err); process.exit(1); });

// Middleware
app.use(helmet());
app.use(cors({ origin: (process.env.CORS_ORIGINS || '').split(',').filter(Boolean) || '*', credentials: true }));
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

const limiter = rateLimit({ windowMs: 60 * 1000, max: 120 });
app.use(limiter);

// Static
const uploadDir = process.env.UPLOAD_DIR || path.join(__dirname, '../uploads');
const reportDir = process.env.REPORTS_DIR || path.join(__dirname, '../reports');
app.use('/uploads', express.static(uploadDir));
app.use('/reports', express.static(reportDir));

// Routes (prefixed with /api)
app.use('/api/auth', authRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/annotations', annotationRoutes);
app.use('/api/reports', reportRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 8001;
server.listen(PORT, () => console.log(`Express server running on :${PORT}`));
