'use client'

import { SessionRestorer as SharedSessionRestorer } from '@furfield/auth-service'
import { createClient } from '@/lib/supabase/client'

/**
 * Platform Admin SessionRestorer
 * 
 * Wrapper around the shared SessionRestorer component that provides
 * the Platform Admin's Supabase client instance.
 */
export function SessionRestorer() {
  const supabaseClient = createClient()
  
  return <SharedSessionRestorer supabaseClient={supabaseClient} appName="Platform Admin" />
}
