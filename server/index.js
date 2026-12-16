// ==============================================================================
// Micro Job Marketplace Platform - Express Backend Entry Point
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Architecture: Node.js + Express.js + RESTful API
// ==============================================================================

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import buyerRoutes from './routes/buyerRoutes.js';
import freelancerRoutes from './routes/freelancerRoutes.js';
import walletRoutes from './routes/walletRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import storageRoutes from './routes/storageRoutes.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security & Parsing Middlewares
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global Rate Limiting
app.use('/api', globalLimiter);

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    platform: 'Micro Job Marketplace Bangladesh',
    timestamp: new Date().toISOString()
  });
});

// RESTful Route Mounts
app.use('/api/auth', authRoutes);
app.use('/api/buyer', buyerRoutes);
app.use('/api/freelancer', freelancerRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/support', supportRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/storage', storageRoutes);

// Public Error Masking Middleware (Catches and sanitizes all uncaught errors)
app.use(errorHandler);

// Start Server only when running standalone (not inside Vercel Serverless)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(`MicroJob BD API Server is actively running on port ${PORT}`);
    console.log(`Base URL: http://localhost:${PORT}/api`);
    console.log(`=======================================================`);
  });
}

export default app;
