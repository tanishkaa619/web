import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { db } from './server/db';
import { requireAdminAuth, generateToken, AuthenticatedRequest } from './server/auth';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parsing middleware with generous limit for JSON
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Ensure upload directory exists
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Serve uploaded files statically with cross-origin headers & correct MIME types
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(uploadsDir, {
    maxAge: '1d',
    setHeaders: (res, filePath) => {
      const ext = path.extname(filePath).toLowerCase();
      if (ext === '.mp4') res.setHeader('Content-Type', 'video/mp4');
      else if (ext === '.webm') res.setHeader('Content-Type', 'video/webm');
      else if (ext === '.mov') res.setHeader('Content-Type', 'video/quicktime');
      else if (ext === '.mp3') res.setHeader('Content-Type', 'audio/mpeg');
      else if (ext === '.wav') res.setHeader('Content-Type', 'audio/wav');
      else if (ext === '.m4a') res.setHeader('Content-Type', 'audio/mp4');
      else if (ext === '.ogg' || ext === '.oga') res.setHeader('Content-Type', 'audio/ogg');
      else if (ext === '.jpg' || ext === '.jpeg') res.setHeader('Content-Type', 'image/jpeg');
      else if (ext === '.png') res.setHeader('Content-Type', 'image/png');
      else if (ext === '.webp') res.setHeader('Content-Type', 'image/webp');
      else if (ext === '.gif') res.setHeader('Content-Type', 'image/gif');
    }
  })
);

// Multer storage configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    let fallbackExt = '.jpg';
    if (file.mimetype.startsWith('audio/')) fallbackExt = '.mp3';
    else if (file.mimetype.startsWith('video/')) fallbackExt = '.mp4';
    
    const ext = path.extname(file.originalname).toLowerCase() || fallbackExt;
    cb(null, 'love-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB per file (photos, videos, audio)
  fileFilter: (_req, file, cb) => {
    const isImage = file.mimetype.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp|heic|bmp|svg)$/i.test(file.originalname);
    const isVideo = file.mimetype.startsWith('video/') || /\.(mp4|mov|webm|m4v|ogg|ogv|avi|mkv|3gp)$/i.test(file.originalname);
    const isAudio = file.mimetype.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|wma|opus|oga)$/i.test(file.originalname);
    if (isImage || isVideo || isAudio) {
      cb(null, true);
    } else {
      cb(new Error('Only photo, video, and audio files (JPG, PNG, MP4, MP3, WAV, M4A, etc.) are allowed'));
    }
  }
});

// ==========================================
// API ROUTES
// ==========================================

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Auth Routes
app.get('/api/auth/session', (_req, res) => {
  const admin = db.getPrimaryAdmin();
  if (!admin) {
    return res.status(404).json({ error: 'No admin user configured' });
  }
  const token = generateToken({ id: admin.id, email: admin.email, role: admin.role });
  res.json({ token, user: admin });
});

app.post('/api/auth/session', (_req, res) => {
  const admin = db.getPrimaryAdmin();
  if (!admin) {
    return res.status(404).json({ error: 'No admin user configured' });
  }
  const token = generateToken({ id: admin.id, email: admin.email, role: admin.role });
  res.json({ token, user: admin });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const isMatch = bcrypt.compareSync(password, user.passwordHash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = generateToken({ id: user.id, email: user.email, role: user.role });
  const { passwordHash, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

app.get('/api/auth/me', requireAdminAuth, (req: AuthenticatedRequest, res) => {
  res.json({ user: req.user });
});

app.put('/api/auth/profile', requireAdminAuth, (req: AuthenticatedRequest, res) => {
  const { email, password } = req.body;
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const updated = db.updateAdminCredentials(req.user.id, email, password);
  if (!updated) {
    return res.status(400).json({ error: 'Failed to update credentials' });
  }
  res.json({ user: updated, message: 'Profile updated successfully' });
});

// Site Content
app.get('/api/content', (_req, res) => {
  const content = db.getSiteContent();
  res.json(content);
});

app.post('/api/verify-passcode', (req, res) => {
  const { code } = req.body;
  if (!code) {
    return res.status(400).json({ valid: false, error: 'Passcode is required' });
  }
  const isValid = db.verifyPasscode(code);
  res.json({ valid: isValid });
});

app.put('/api/content', requireAdminAuth, (req, res) => {
  const updated = db.updateSiteContent(req.body);
  res.json(updated);
});

// Chapters
app.get('/api/chapters', (_req, res) => {
  const chapters = db.getChapters();
  res.json(chapters);
});

app.get('/api/chapters/:id', (req, res) => {
  const chapter = db.getChapterById(req.params.id);
  if (!chapter) {
    return res.status(404).json({ error: 'Chapter not found' });
  }
  res.json(chapter);
});

app.post('/api/chapters', requireAdminAuth, (req, res) => {
  const { chapterNumber, title, description, coverImage, audioUrl, audioTitle } = req.body;
  if (!title) {
    return res.status(400).json({ error: 'Chapter title is required' });
  }
  const created = db.createChapter({
    chapterNumber: chapterNumber || '',
    title,
    description: description || '',
    coverImage: coverImage || '',
    audioUrl: audioUrl || '',
    audioTitle: audioTitle || ''
  });
  res.status(201).json(created);
});

app.put('/api/chapters/:id', requireAdminAuth, (req, res) => {
  const updated = db.updateChapter(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Chapter not found' });
  }
  res.json(updated);
});

app.delete('/api/chapters/:id', requireAdminAuth, (req, res) => {
  const success = db.deleteChapter(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Chapter not found' });
  }
  res.json({ success: true, message: 'Chapter deleted' });
});

app.post('/api/chapters/reorder', requireAdminAuth, (req, res) => {
  const { orderedIds } = req.body;
  if (!Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'orderedIds must be an array' });
  }
  const reordered = db.reorderChapters(orderedIds);
  res.json(reordered);
});

// Photos
app.get('/api/photos', (req, res) => {
  const chapterId = req.query.chapterId as string | undefined;
  const photos = db.getPhotos(chapterId);
  res.json(photos);
});

app.post('/api/photos', requireAdminAuth, (req, res) => {
  const { chapterId, imageUrl, mediaType, title, note, date } = req.body;
  if (!chapterId || !imageUrl || !note) {
    return res.status(400).json({ error: 'chapterId, imageUrl and note are required' });
  }
  const created = db.createPhoto({
    chapterId,
    imageUrl,
    mediaType,
    title,
    note,
    date
  });
  res.status(201).json(created);
});

app.put('/api/photos/:id', requireAdminAuth, (req, res) => {
  const updated = db.updatePhoto(req.params.id, req.body);
  if (!updated) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  res.json(updated);
});

app.delete('/api/photos/:id', requireAdminAuth, (req, res) => {
  const success = db.deletePhoto(req.params.id);
  if (!success) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  res.json({ success: true, message: 'Photo deleted' });
});

app.post('/api/photos/reorder', requireAdminAuth, (req, res) => {
  const { chapterId, orderedIds } = req.body;
  if (!chapterId || !Array.isArray(orderedIds)) {
    return res.status(400).json({ error: 'chapterId and orderedIds array are required' });
  }
  const reordered = db.reorderPhotos(chapterId, orderedIds);
  res.json(reordered);
});

// Like / Heart photo (Public)
app.post('/api/photos/:id/like', (req, res) => {
  const likes = db.likePhoto(req.params.id);
  res.json({ likesCount: likes });
});

// Media Upload Endpoint (Single file: Photo, Video, or Audio)
app.post('/api/upload', requireAdminAuth, (req, res, next) => {
  upload.any()(req, res, err => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Upload failed' });
    }
    const file = req.files && (req.files as Express.Multer.File[])[0];
    if (!file) {
      return res.status(400).json({ error: 'No media file uploaded' });
    }
    const fileUrl = `/uploads/${file.filename}`;
    const isAudio = file.mimetype.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac|flac|wma|opus|oga)$/i.test(file.originalname);
    const isVideo = file.mimetype.startsWith('video/') || /\.(mp4|mov|webm|m4v|ogg|ogv|avi|mkv|3gp)$/i.test(file.originalname);
    const mediaType = isAudio ? 'audio' : isVideo ? 'video' : 'image';

    res.json({
      url: fileUrl,
      filename: file.filename,
      mediaType,
      originalName: file.originalname
    });
  });
});

// Dedicated Audio Upload Endpoint
app.post('/api/upload-audio', requireAdminAuth, (req, res) => {
  upload.any()(req, res, err => {
    if (err) {
      return res.status(400).json({ error: err.message || 'Audio upload failed' });
    }
    const file = req.files && (req.files as Express.Multer.File[])[0];
    if (!file) {
      return res.status(400).json({ error: 'No audio file uploaded' });
    }
    const fileUrl = `/uploads/${file.filename}`;
    res.json({
      url: fileUrl,
      filename: file.filename,
      mediaType: 'audio',
      originalName: file.originalname
    });
  });
});

// Multi-Media Upload Endpoint (Up to 20 files at once: Photos & Videos)
app.post('/api/upload-multiple', requireAdminAuth, upload.array('images', 20), (req, res) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No media files uploaded' });
  }
  const uploaded = files.map(file => {
    const isVideo = file.mimetype.startsWith('video/') || /\.(mp4|mov|webm|m4v|ogg|ogv|avi|mkv|3gp)$/i.test(file.originalname);
    return {
      url: `/uploads/${file.filename}`,
      filename: file.filename,
      originalName: file.originalname,
      mediaType: isVideo ? 'video' : 'image'
    };
  });
  res.json({ files: uploaded });
});

// Batch create photos
app.post('/api/photos/batch', requireAdminAuth, (req, res) => {
  const { photos } = req.body;
  if (!Array.isArray(photos) || photos.length === 0) {
    return res.status(400).json({ error: 'photos array is required' });
  }
  const created = db.createPhotosBatch(photos);
  res.status(201).json(created);
});

// Reset to seed demo data (Protected)
app.post('/api/reset-demo', requireAdminAuth, (_req, res) => {
  db.resetToDefault();
  res.json({ success: true, message: 'Reset database to demo data' });
});

// ==========================================
// VITE / STATIC SERVING
// ==========================================
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`💖 Love Story Full-Stack Server running on http://0.0.0.0:${PORT}`);
  });
}

start();
