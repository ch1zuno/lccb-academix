import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || 'https://wxxyeijueodxxqvwemjx.supabase.co').trim();
const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

export const isSupabaseAuthConfigured = Boolean(supabaseUrl && supabaseAnonKey);

const noopSupabase = {
  auth: {
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
    signInWithOAuth: async () => ({ data: null, error: new Error('Supabase Auth is not configured for this build.') }),
    signOut: async () => ({ error: null }),
  },
};

export const supabase = isSupabaseAuthConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : noopSupabase;

export async function signInWithGoogleLccb() {
  if (!isSupabaseAuthConfigured) {
    throw new Error('Google Sign-In via Supabase is not configured for this deployment.');
  }
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/`,
      queryParams: {
        hd: 'lccbonline.edu.ph',
        prompt: 'select_account',
      },
    },
  });
  if (error) throw error;
  return data;
}
