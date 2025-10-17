'use client'

import React, { useEffect, useRef, useState, useLayoutEffect } from 'react'
import { recordActivity } from '@furfield/auth-service'

/**
 * Platform Admin SessionRestorer
 *
 * Handles session restoration from URL tokens passed from auth service
 */
export function SessionRestorer() {
  const isServer = typeof window === 'undefined'
  console.log(`[${new Date().toISOString()}] [Platform Admin] SessionRestorer function called - isServer: ${isServer}`)
  const hasRunRef = useRef(false)
  const [mounted, setMounted] = useState(false)

  console.log(`[${new Date().toISOString()}] [Platform Admin] SessionRestorer component rendered - isServer: ${isServer}`)

  // Try to run session restoration logic directly in component body
  if (!isServer && !hasRunRef.current) {
    hasRunRef.current = true
    console.error(`[${new Date().toISOString()}] [Platform Admin] ===== RUNNING SESSION RESTORATION IN COMPONENT BODY =====`)

    try {
      // Extract tokens from URL
      const urlParams = new URLSearchParams(window.location.search)
      const accessToken = urlParams.get('access_token')
      const refreshToken = urlParams.get('refresh_token')

      console.log(`[${new Date().toISOString()}] [Platform Admin] Tokens found:`, { accessToken: !!accessToken, refreshToken: !!refreshToken })

      if (accessToken && refreshToken) {
        console.log(`[${new Date().toISOString()}] [Platform Admin] Tokens found, proceeding with restoration`)

        // Call setSession immediately
        const restoreSession = async () => {
          try {
            console.log(`[${new Date().toISOString()}] [Platform Admin] About to dynamically import auth service`)

            const { authClient } = await import('@furfield/auth-service')
            console.log(`[${new Date().toISOString()}] [Platform Admin] Auth service imported successfully`)

            const supabaseClient = authClient.getSupabaseClient()
            console.log(`[${new Date().toISOString()}] [Platform Admin] Got Supabase client`)

            const { data, error } = await supabaseClient.auth.setSession({
              access_token: accessToken,
              refresh_token: refreshToken
            })

            console.log(`[${new Date().toISOString()}] [Platform Admin] setSession result:`, { hasData: !!data, hasError: !!error })

            if (error) {
              console.error(`[${new Date().toISOString()}] [Platform Admin] Error setting session:`, error)
              return
            }

            console.log(`[${new Date().toISOString()}] [Platform Admin] Session set successfully`)

            // Record activity to prevent immediate inactivity timeout
            recordActivity()

            // Give auth state time to propagate, then check if user is available
            setTimeout(async () => {
              try {
                const { data: sessionData } = await supabaseClient.auth.getSession()
                console.log(`[${new Date().toISOString()}] [Platform Admin] Session check after set:`, { hasSession: !!sessionData.session, userId: sessionData.session?.user?.id })

                if (sessionData.session) {
                  console.log(`[${new Date().toISOString()}] [Platform Admin] Session verified, dispatching custom event`)
                  // Dispatch custom event for AuthProvider to listen for
                  window.dispatchEvent(new Event('furfield-session-restored'))
                }
              } catch (error) {
                console.error(`[${new Date().toISOString()}] [Platform Admin] Error checking session:`, error)
              }
            }, 500)

            console.log(`[${new Date().toISOString()}] [Platform Admin] Session restoration completed`)

            // Clean up URL
            const url = new URL(window.location.href)
            url.searchParams.delete('access_token')
            url.searchParams.delete('refresh_token')
            window.history.replaceState({}, '', url.pathname + url.search)

          } catch (error) {
            console.error(`[${new Date().toISOString()}] [Platform Admin] Exception in session restoration:`, error)
          }
        }

        restoreSession()
      } else {
        console.log(`[${new Date().toISOString()}] [Platform Admin] No tokens found in URL`)
      }
    } catch (error) {
      console.error(`[${new Date().toISOString()}] [Platform Admin] Error in session restoration setup:`, error)
    }
  }

  useEffect(() => {
    if (mounted) {
      console.warn(`[${new Date().toISOString()}] [Platform Admin] ===== COMPONENT MOUNTED =====`)
    }
  }, [mounted])

  return null
}
