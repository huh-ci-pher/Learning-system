import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !key) {
  console.warn(
    '[DevOS] Supabase env vars not set. ' +
    'Create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. ' +
    'App will run in localStorage-only mode.'
  )
}

export const supabase = (url && key)
  ? createClient(url, key, {
      auth: {
        autoRefreshToken:  true,
        persistSession:    true,
        detectSessionInUrl: true,
      },
    })
  : null

export const isSupabaseEnabled = !!supabase
