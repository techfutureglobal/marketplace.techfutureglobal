// ==============================================================================
// Centralized Database & Storage Configuration File
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Provides unified client access to database endpoints and storage uploaders.
// ==============================================================================

import { DB_TABLES } from './dbFields.js';

// Safe environment variable helper compatible with both Vite and Node.js
const getEnv = (key, fallback) => {
  if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key] !== undefined) {
    return import.meta.env[key];
  }
  if (typeof process !== 'undefined' && process.env && process.env[key] !== undefined) {
    return process.env[key];
  }
  return fallback;
};

// Supabase REST client configuration
export const DB_CONFIG = {
  driver: getEnv('VITE_DB_DRIVER', 'supabase'),
  supabaseUrl: getEnv('VITE_SUPABASE_URL', 'https://mgifpeeszfnxpocuirxd.supabase.co'),
  supabaseAnonKey: getEnv('VITE_SUPABASE_ANON_KEY', 'sb_publishable_nsIxQU-r_Z8MiWv59IFbtA_qXmgl6ae'),
  apiBaseUrl: getEnv('VITE_API_BASE_URL', '/api'),
  tables: DB_TABLES
};

// Storage configuration (Backblaze B2 / Cloudinary / R2 / S3 zero-downtime abstraction)
export const STORAGE_CONFIG = {
  provider: getEnv('VITE_STORAGE_PROVIDER', 'b2'),
  cloudinaryCloudName: getEnv('VITE_CLOUDINARY_CLOUD_NAME', 'w0snfxnz'),
  cloudinaryUploadPreset: getEnv('VITE_CLOUDINARY_UPLOAD_PRESET', 'techfuture_preset'),
  cdnBaseUrl: getEnv('VITE_CLOUDINARY_CDN_BASE', 'https://res.cloudinary.com/w0snfxnz/image/upload'),
  s3CdnBaseUrl: getEnv('VITE_S3_CDN_BASE_URL', ''),
  b2ProxyBaseUrl: `${getEnv('VITE_API_BASE_URL', '/api')}/storage/file`
};

// Zero-downtime asset URL resolver
export const resolveStorageUrl = (pathOrUrl) => {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://') || pathOrUrl.startsWith('data:')) {
    return pathOrUrl;
  }
  if (STORAGE_CONFIG.provider === 'b2') {
    return `${STORAGE_CONFIG.b2ProxyBaseUrl}/${pathOrUrl.replace(/^\//, '')}`;
  }
  if (STORAGE_CONFIG.provider === 'cloudinary') {
    return `${STORAGE_CONFIG.cdnBaseUrl}/${pathOrUrl.replace(/^\//, '')}`;
  }
  return `${STORAGE_CONFIG.s3CdnBaseUrl}/${pathOrUrl.replace(/^\//, '')}`;
};

// Platform constants
export const PLATFORM_CONFIG = {
  CURRENCY: 'BDT',
  CURRENCY_SYMBOL: '৳',
  FREELANCER_SIGNUP_BONUS: 100.00,
  COMPULSORY_CONTRIBUTION_DEFAULT: 500.00,
  WITHDRAWAL_CONTRIBUTION_PERCENT: 10.00,
  MIN_WITHDRAWAL: 100.00,
  SUPPORT_PHONE: '+880 1844-288015',
  SUPPORT_EMAIL: 'support@techfutureglobal.com'
};
