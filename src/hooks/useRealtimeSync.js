// ==============================================================================
// Centralized Supabase Realtime + Polling Sync Hook
// Micro Job Marketplace Platform (marketplace.techfutureglobal.com)
// Automatically triggers silent background refreshes whenever DB tables change
// so users never have to manually reload the page.
// All comments in 100% professional English.
// ==============================================================================

import { useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import { DB_CONFIG } from '../config/dbConfig.js';

let sharedRealtimeClient = null;

const getRealtimeClient = () => {
  if (!sharedRealtimeClient && DB_CONFIG.supabaseUrl && DB_CONFIG.supabaseAnonKey) {
    sharedRealtimeClient = createClient(DB_CONFIG.supabaseUrl, DB_CONFIG.supabaseAnonKey, {
      auth: { persistSession: false }
    });
  }
  return sharedRealtimeClient;
};

/**
 * Subscribe to Supabase postgres_changes for the given tables and invoke onSync
 * with a lightweight fallback interval in case WebSocket events are paused.
 * @param {string[]} tables
 * @param {Function} onSync
 * @param {boolean} enabled
 * @param {number} fallbackIntervalMs
 */
export const useRealtimeSync = (tables = [], onSync, enabled = true, fallbackIntervalMs = 3000) => {
  const callbackRef = useRef(onSync);
  callbackRef.current = onSync;

  const tablesKey = tables.join(',');

  useEffect(() => {
    if (!enabled || !tablesKey) return;

    let debounceTimer = null;
    const triggerSync = () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        if (typeof callbackRef.current === 'function') {
          callbackRef.current();
        }
      }, 300);
    };

    const client = getRealtimeClient();
    let channel = null;

    if (client) {
      const channelName = `rt-sync-${tables.join('-')}-${Math.random().toString(36).slice(2, 8)}`;
      channel = client.channel(channelName);

      tables.forEach((table) => {
        channel = channel.on(
          'postgres_changes',
          { event: '*', schema: 'public', table },
          triggerSync
        );
      });

      channel.subscribe();
    }

    // Lightweight background sync fallback (ensures near-instant updates even if RLS blocks anon realtime)
    const intervalId = setInterval(() => {
      if (document.visibilityState === 'visible' && typeof callbackRef.current === 'function') {
        callbackRef.current();
      }
    }, fallbackIntervalMs);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        triggerSync();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);

    return () => {
      if (debounceTimer) clearTimeout(debounceTimer);
      clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      if (channel && client) {
        client.removeChannel(channel);
      }
    };
  }, [enabled, tablesKey, fallbackIntervalMs]);
};
