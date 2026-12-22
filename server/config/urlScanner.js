// ==============================================================================
// VirusTotal API v3 URL Safety Scanner
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Scans target URLs submitted by buyers/freelancers via https://www.virustotal.com/api/v3/urls
// All comments in 100% professional English.
// ==============================================================================

import dotenv from 'dotenv';
dotenv.config();

const VT_API_BASE = 'https://www.virustotal.com/api/v3';

/**
 * Validate URL protocol (only http/https allowed) and build VirusTotal URL ID
 * @param {string} rawUrl
 */
export const getVirusTotalUrlId = (rawUrl) => {
  const parsed = new URL(rawUrl);
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error('Only http and https URLs are permitted.');
  }
  return Buffer.from(parsed.toString()).toString('base64url');
};

/**
 * Scan a URL using VirusTotal v3 API (https://www.virustotal.com/api/v3/urls)
 * Blocks malicious or phishing links when VIRUSTOTAL_API_KEY is configured.
 * @param {string} targetUrl
 */
export const scanUrlWithVirusTotal = async (targetUrl) => {
  let urlId;
  try {
    urlId = getVirusTotalUrlId(targetUrl);
  } catch (err) {
    return {
      safe: false,
      reason: 'Invalid URL format. Only valid http:// or https:// links are allowed.',
      guiUrl: null
    };
  }

  const guiUrl = `https://www.virustotal.com/gui/url/${urlId}`;
  const apiKey = process.env.VIRUSTOTAL_API_KEY;

  if (!apiKey) {
    return {
      safe: true,
      scanned: false,
      guiUrl
    };
  }

  try {
    // 1. Check existing VirusTotal URL report first
    const reportRes = await fetch(`${VT_API_BASE}/urls/${urlId}`, {
      method: 'GET',
      headers: { 'x-apikey': apiKey }
    });

    let stats = null;

    if (reportRes.ok) {
      const reportData = await reportRes.json();
      stats = reportData?.data?.attributes?.last_analysis_stats || null;
    } else if (reportRes.status === 404) {
      // 2. Submit URL for fresh VirusTotal scan
      const body = new URLSearchParams({ url: targetUrl });
      const submitRes = await fetch(`${VT_API_BASE}/urls`, {
        method: 'POST',
        headers: {
          'x-apikey': apiKey,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body
      });

      if (submitRes.ok) {
        const submitData = await submitRes.json();
        const analysisId = submitData?.data?.id;
        if (analysisId) {
          const analysisRes = await fetch(`${VT_API_BASE}/analyses/${analysisId}`, {
            method: 'GET',
            headers: { 'x-apikey': apiKey }
          });
          if (analysisRes.ok) {
            const analysisData = await analysisRes.json();
            stats = analysisData?.data?.attributes?.stats || null;
          }
        }
      }
    }

    if (stats && (Number(stats.malicious || 0) > 0 || Number(stats.suspicious || 0) > 0)) {
      return {
        safe: false,
        scanned: true,
        malicious: Number(stats.malicious || 0),
        suspicious: Number(stats.suspicious || 0),
        guiUrl,
        reason: 'This URL was flagged as unsafe/malicious by VirusTotal security scan.'
      };
    }

    return {
      safe: true,
      scanned: true,
      malicious: 0,
      suspicious: 0,
      guiUrl
    };
  } catch (err) {
    console.warn('[VirusTotal Scan Warning]', err.message);
    return {
      safe: true,
      scanned: false,
      guiUrl
    };
  }
};
