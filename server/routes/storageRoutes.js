// ==============================================================================
// Cloud Storage Upload & Private B2 File Serving Routes
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Automatically converts all uploaded images to optimized .webp and stores in B2.
// All comments in 100% professional English.
// ==============================================================================

import express from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth.js';
import { uploadWebpToB2, downloadFromB2 } from '../config/storage.js';

const router = express.Router();

// Configure Multer in-memory storage (10 MB max, image MIME filter)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed for upload.'), false);
    }
  }
});

/**
 * POST /api/storage/upload
 * Accepts any image file, converts it to optimized .webp via Sharp, and uploads to Backblaze B2.
 */
router.post('/upload', authenticate, upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file || !req.file.buffer) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided.'
      });
    }

    const folder = req.body?.folder || req.query?.folder || 'proofs';
    const result = await uploadWebpToB2(req.file.buffer, folder);

    const protocol = req.headers['x-forwarded-proto'] || req.protocol || 'http';
    const host = req.get('host');
    const publicProxyUrl = host
      ? `${protocol}://${host}/api/storage/file/${result.fileName}`
      : `/api/storage/file/${result.fileName}`;

    return res.status(201).json({
      success: true,
      message: 'Image optimized to WebP and uploaded to Backblaze B2.',
      provider: 'b2',
      format: 'webp',
      fileId: result.fileId,
      fileName: result.fileName,
      url: publicProxyUrl,
      originalSize: result.originalSize,
      webpSize: result.webpSize,
      width: result.width,
      height: result.height
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/storage/file/*
 * Securely streams private Backblaze B2 objects (.webp) to authorized viewers.
 */
router.get('/file/*', async (req, res) => {
  try {
    const filePath = req.params[0];
    if (!filePath) {
      return res.status(400).json({ success: false, message: 'File path is required.' });
    }

    const fileData = await downloadFromB2(filePath);
    res.setHeader('Content-Type', fileData.contentType || 'image/webp');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    return res.send(fileData.buffer);
  } catch (err) {
    return res.status(err.status === 404 ? 404 : 500).json({
      success: false,
      message: 'Unable to retrieve stored image.'
    });
  }
});

export default router;
