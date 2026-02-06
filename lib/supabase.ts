
import { createClient } from '@supabase/supabase-js';

// Safe environment variable accessor for browser environments
const getEnv = (key: string, defaultValue: string) => {
  try {
    // Try explicit node-style process.env first (for build tools that polyfill it)
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch (e) {
    // Ignore ReferenceErrors
  }
  return defaultValue;
};

// Fallback to placeholders to ensure the app initializes even if env vars are missing
// This prevents "White Screen" or "500 Server Error" during static serving
const SUPABASE_URL = getEnv('REACT_APP_SUPABASE_URL', 'https://placeholder-url.supabase.co');
const SUPABASE_ANON_KEY = getEnv('REACT_APP_SUPABASE_ANON_KEY', 'placeholder-key');

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
