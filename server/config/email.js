// ==============================================================================
// Centralized Email Notification Service
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Supports Resend API and graceful development fallbacks
// ==============================================================================

import { Resend } from 'resend';
import dotenv from 'dotenv';
dotenv.config();

const resendApiKey = process.env.RESEND_API_KEY || '';
const resend = resendApiKey ? new Resend(resendApiKey) : null;
const senderEmail = process.env.RESEND_SENDER_EMAIL || 'noreply@teachfutureglobal.com';

/**
 * Send Transactional Email
 * @param {string} to - Recipient email
 * @param {string} subject - Email subject
 * @param {string} html - HTML message content
 */
export const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!resend) {
      console.log(`[Email Mock (${to})] Subject: ${subject}`);
      return { success: true, mocked: true };
    }

    const { data, error } = await resend.emails.send({
      from: `MicroJob BD <${senderEmail}>`,
      to: [to],
      subject,
      html
    });

    if (error) {
      console.warn('[Email Warning - Provider Error]', error.message);
      return { success: false, error: error.message };
    }

    return { success: true, data };
  } catch (err) {
    console.warn('[Email Error - Failed to dispatch]', err.message);
    return { success: false, error: err.message };
  }
};
