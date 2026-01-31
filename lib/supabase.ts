
import { createClient } from 'https://esm.sh/@supabase/supabase-js@^2.45.4';

/**
 * Supabase client initialization.
 * Uses environment variables for configuration.
 * Includes fallbacks to valid URL formats to prevent the "supabaseUrl is required" error
 * if environment variables are not yet propagated.
 */
const rawUrl = process.env.SUPABASE_URL;
const rawKey = process.env.SUPABASE_ANON_KEY;

const supabaseUrl = (rawUrl && rawUrl.trim() !== "") ? rawUrl : 'https://placeholder.supabase.co';
const supabaseAnonKey = (rawKey && rawKey.trim() !== "") ? rawKey : 'placeholder-anon-key';

if (!rawUrl || !rawKey) {
  console.warn(
    "Supabase configuration missing or incomplete. Using placeholders. " +
    "Database operations will fail until valid credentials are provided."
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
