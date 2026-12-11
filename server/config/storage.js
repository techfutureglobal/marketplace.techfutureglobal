// ==============================================================================
// Centralized Cloud Storage & WebP Optimization Service
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Optimizes all uploaded images to .webp via Sharp and stores in Backblaze B2.
// All comments in 100% professional English.
// ==============================================================================

import crypto from 'crypto';
import sharp from 'sharp';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';
dotenv.config();

const B2_CONFIG = {
  bucketId: process.env.B2_BUCKET_ID || '7b91d6515fe13bafa9220c1e',
  bucketName: process.env.B2_BUCKET_NAME || 'marketplace',
  endpoint: process.env.B2_ENDPOINT || 's3.us-east-005.backblazeb2.com',
  keyId: process.env.B2_KEY_ID || 'b161f1bf92ce',
  applicationKey: process.env.B2_APPLICATION_KEY || '0052265a582d3f3acbf2c69e1df10abb66a069fab9'
};

// Cached Backblaze B2 session authorization
let b2Session = {
  authorizationToken: null,
  apiUrl: null,
  downloadUrl: null,
  expiresAt: 0
};

/**
 * Authorize with Backblaze B2 Native API and cache session tokens
 */
export const authorizeB2 = async (forceRefresh = false) => {
  if (!forceRefresh && b2Session.authorizationToken && Date.now() < b2Session.expiresAt) {
    return b2Session;
  }

  const credentials = Buffer.from(`${B2_CONFIG.keyId}:${B2_CONFIG.applicationKey}`).toString('base64');
  const res = await fetch('https://api.backblazeb2.com/b2api/v2/b2_authorize_account', {
    method: 'GET',
    headers: {
      Authorization: `Basic ${credentials}`
    }
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Backblaze B2 authorization failed: ${errText}`);
  }

  const data = await res.json();
  b2Session = {
    authorizationToken: data.authorizationToken,
    apiUrl: data.apiUrl,
    downloadUrl: data.downloadUrl,
    // Refresh every 12 hours (tokens are valid for 24 hours)
    expiresAt: Date.now() + 12 * 60 * 60 * 1000
  };

  return b2Session;
};

/**
 * Convert any input image buffer to an optimized .webp buffer
 * @param {Buffer} inputBuffer
 * @returns {Promise<{ buffer: Buffer, width: number, height: number, size: number }>}
 */
export const optimizeImageToWebp = async (inputBuffer) => {
  const { data, info } = await sharp(inputBuffer)
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 82, effort: 4 })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: data,
    width: info.width,
    height: info.height,
    size: data.length
  };
};

/**
 * Optimize image to .webp and upload to Backblaze B2 private bucket
 * @param {Buffer} inputBuffer
 * @param {string} folder
 */
export const uploadWebpToB2 = async (inputBuffer, folder = 'proofs') => {
  const safeFolder = String(folder || 'uploads').replace(/[^a-zA-Z0-9_-]/g, '');
  const optimized = await optimizeImageToWebp(inputBuffer);
  const fileName = `${safeFolder}/${Date.now()}_${uuidv4().slice(0, 8)}.webp`;
  const sha1 = crypto.createHash('sha1').update(optimized.buffer).digest('hex');

  const session = await authorizeB2();

  // Obtain upload URL and token for the target bucket
  const uploadUrlRes = await fetch(`${session.apiUrl}/b2api/v2/b2_get_upload_url`, {
    method: 'POST',
    headers: {
      Authorization: session.authorizationToken,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ bucketId: B2_CONFIG.bucketId })
  });

  if (!uploadUrlRes.ok) {
    const errText = await uploadUrlRes.text();
    throw new Error(`Failed to obtain Backblaze B2 upload URL: ${errText}`);
  }

  const uploadUrlData = await uploadUrlRes.json();

  // Upload optimized WebP file bytes
  const uploadRes = await fetch(uploadUrlData.uploadUrl, {
    method: 'POST',
    headers: {
      Authorization: uploadUrlData.authorizationToken,
      'X-Bz-File-Name': encodeURIComponent(fileName).replace(/%2F/g, '/'),
      'Content-Type': 'image/webp',
      'Content-Length': String(optimized.buffer.length),
      'X-Bz-Content-Sha1': sha1
    },
    body: optimized.buffer
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text();
    throw new Error(`Backblaze B2 upload failed: ${errText}`);
  }

  const uploadResult = await uploadRes.json();

  return {
    fileId: uploadResult.fileId,
    fileName: uploadResult.fileName,
    contentType: 'image/webp',
    originalSize: inputBuffer.length,
    webpSize: optimized.size,
    width: optimized.width,
    height: optimized.height,
    bucketName: B2_CONFIG.bucketName
  };
};

/**
 * Fetch a private file from Backblaze B2 bucket for authenticated/proxied viewing
 * @param {string} fileName
 */
export const downloadFromB2 = async (fileName) => {
  const cleanName = String(fileName || '').replace(/^\/+/, '');
  if (!cleanName || cleanName.includes('..')) {
    throw new Error('Invalid file path.');
  }

  let session = await authorizeB2();
  const targetUrl = `${session.downloadUrl}/file/${B2_CONFIG.bucketName}/${cleanName}`;

  let res = await fetch(targetUrl, {
    headers: { Authorization: session.authorizationToken }
  });

  // Retry once with fresh token if expired
  if (res.status === 401) {
    session = await authorizeB2(true);
    res = await fetch(targetUrl, {
      headers: { Authorization: session.authorizationToken }
    });
  }

  if (!res.ok) {
    const error = new Error('File not found in storage.');
    error.status = res.status;
    throw error;
  }

  const arrayBuffer = await res.arrayBuffer();
  return {
    buffer: Buffer.from(arrayBuffer),
    contentType: res.headers.get('content-type') || 'image/webp'
  };
};

/**
 * Extract B2 fileName from proxy URL or raw path and delete it from Backblaze B2
 * @param {string} urlOrFileName
 */
export const deleteFromB2 = async (urlOrFileName) => {
  try {
    if (!urlOrFileName) return false;
    let fileName = String(urlOrFileName);
    const marker = '/api/storage/file/';
    const idx = fileName.indexOf(marker);
    if (idx !== -1) {
      fileName = fileName.slice(idx + marker.length);
    } else if (fileName.startsWith('http://') || fileName.startsWith('https://')) {
      // External URL (not hosted on B2)
      return false;
    }

    fileName = decodeURIComponent(fileName).replace(/^\/+/, '');
    if (!fileName || fileName.includes('..')) return false;

    const session = await authorizeB2();

    // Lookup fileId by fileName
    const listRes = await fetch(`${session.apiUrl}/b2api/v2/b2_list_file_names`, {
      method: 'POST',
      headers: {
        Authorization: session.authorizationToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        bucketId: B2_CONFIG.bucketId,
        startFileName: fileName,
        maxFileCount: 1
      })
    });

    if (!listRes.ok) return false;
    const listData = await listRes.json();
    const targetFile = (listData.files || []).find(f => f.fileName === fileName);
    if (!targetFile) return false;

    // Delete file version from B2
    const delRes = await fetch(`${session.apiUrl}/b2api/v2/b2_delete_file_version`, {
      method: 'POST',
      headers: {
        Authorization: session.authorizationToken,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        fileId: targetFile.fileId,
        fileName: targetFile.fileName
      })
    });

    return delRes.ok;
  } catch (err) {
    console.warn('[B2 Delete Warning]', err.message);
    return false;
  }
};

export { B2_CONFIG };
