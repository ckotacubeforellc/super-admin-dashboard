/**
 * Purpose:
 * Central Supabase client initialization.
 * 
 * Notes:
 * - Accesses SUPABASE_URL and SUPABASE_ANON_KEY from process.env.
 * - Adds safety check to prevent crash if environment variables are missing.
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.39.7';

// Accessing process.env directly.
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

// Export a placeholder or the real client. 
// If variables are missing, we log and provide a way for the app to not crash immediately.
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

/**
 * Helper to ensure we are working with an authenticated super_admin session
 */
export const getAdminSession = async () => {
  if (!supabase) return null;
  const { data: { session }, error } = await supabase.auth.getSession();
  if (error || !session) return null;
  
  const role = session.user.user_metadata?.role;
  if (role !== 'super_admin') return null;
  
  return session;
};
