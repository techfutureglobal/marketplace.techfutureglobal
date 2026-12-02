// ==============================================================================
// Centralized Database Connection & Transaction Manager
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Supports PostgreSQL connection pooling with transactional row-locking (FOR UPDATE)
// and seamless Supabase REST client integration.
// ==============================================================================

import pkg from 'pg';
const { Pool } = pkg;
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL || 'https://fmxrcthfkkvyqswhmcwg.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZteHJjdGhma2t2eXFzd2htY3dnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzOTIyMTYsImV4cCI6MjEwMDk2ODIxNn0.2WyR7iC_8XN1fIeRE8B0xpfdijGjyrwrVPRIetPwcsE';

// Primary Marketplace Supabase REST Client
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    persistSession: false
  }
});

// Secondary TeachFuture Supabase REST Client
// Exclusively used during Freelancer authentication to verify user_id, phone, email & bcrypt password against teachfutureglobal.com all_user table
const teachfutureUrl = process.env.TEACHFUTURE_SUPABASE_URL || 'https://fmxrcthfkkvyqswhmcwg.supabase.co';
const teachfutureKey = process.env.TEACHFUTURE_SUPABASE_SERVICE_ROLE_KEY || process.env.TEACHFUTURE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZteHJjdGhma2t2eXFzd2htY3dnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODUzOTIyMTYsImV4cCI6MjEwMDk2ODIxNn0.2WyR7iC_8XN1fIeRE8B0xpfdijGjyrwrVPRIetPwcsE';

export const teachfutureSupabase = createClient(teachfutureUrl, teachfutureKey, {
  auth: {
    persistSession: false
  }
});

// Direct PostgreSQL Connection Pool (for Concurrency & Row-Level Locking)
let pool = null;

if (process.env.DB_PASS && process.env.DB_USER && process.env.DB_HOST) {
  try {
    pool = new Pool({
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT || '5432', 10),
      database: process.env.DB_NAME || 'postgres',
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      ssl: process.env.DB_SSL === 'false' ? false : { rejectUnauthorized: false },
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 5000,
    });

    pool.on('error', (err) => {
      console.error('[DB Pool Error]', err.message);
    });
  } catch (err) {
    console.warn('[DB Pool Init Warning]', err.message);
  }
}

/**
 * Execute query with optional params
 */
export const query = async (text, params) => {
  if (pool) {
    const start = Date.now();
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    if (process.env.NODE_ENV === 'development') {
      console.log('[DB Query]', { text, duration, rows: res.rowCount });
    }
    return res;
  }
  throw new Error('Direct pool not configured; use Supabase REST client or supply DB_PASS');
};

/**
 * Acquire client for transactional concurrency with row-locking (FOR UPDATE)
 */
export const getTransactionClient = async () => {
  if (pool) {
    const client = await pool.connect();
    return client;
  }
  return null;
};
