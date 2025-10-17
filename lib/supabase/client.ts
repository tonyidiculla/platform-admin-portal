import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js'
import { authClient } from '@furfield/auth-service'
import { Database } from './types'

type AppSupabaseClient = SupabaseClient<Database>

let cachedClient: AppSupabaseClient | null = null

export function createClient(): AppSupabaseClient {
  if (typeof window === 'undefined') {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Missing Supabase environment variables')
    }

    return createSupabaseClient<Database>(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    })
  }

  if (!cachedClient) {
    const authSupabase = authClient.getSupabaseClient()
    cachedClient = authSupabase as unknown as AppSupabaseClient
  }

  return cachedClient
}

export const supabase = createClient()