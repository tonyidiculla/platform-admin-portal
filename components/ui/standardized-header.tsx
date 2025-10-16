'use client'

import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@furfield/auth-service'
import { FurfieldLogo } from '@/components/FurfieldLogo'
import { createClient } from '@/lib/supabase/client'

interface StandardizedHeaderProps {
  title?: string
  subtitle?: string
  homeRoute?: string
}

export function StandardizedHeader({ 
  title = 'Platform Administration', 
  subtitle = 'Platform Management Portal',
  homeRoute = '/'
}: StandardizedHeaderProps) {
  const router = useRouter()
  const { user, signOut } = useAuth()
  const [uploading, setUploading] = useState(false)
  const [menuError, setMenuError] = useState<string | null>(null)
  const [userName, setUserName] = useState<string | null>(null)
  const [userRole, setUserRole] = useState<string>('Platform Admin')
  const [userAvatar, setUserAvatar] = useState<string | null>(null)
  const [profileLoaded, setProfileLoaded] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  useEffect(() => {
    if (user) {
      setProfileLoaded(false)
    }
  }, [user?.id])

  // Helper function to capitalize names properly
  const capitalizeName = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ')
  }

  const email = user?.email ?? "guest@platform.app"
  const rawDisplayName = userName || user?.full_name || user?.user_metadata?.name || email?.split('@')[0] || "Guest"
  const displayName = capitalizeName(rawDisplayName)
  const initials = displayName
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)
  const metadata = (user?.user_metadata ?? {}) as Record<string, unknown>
  const avatarUrl = userAvatar || (typeof metadata.avatar_url === "string" ? metadata.avatar_url : user?.avatar_url || null)
  
  const roleDisplayName = userRole

  // Fetch complete user profile from database
  useEffect(() => {
    async function fetchUserProfile() {
  if (!user?.id || profileLoaded) return

      try {
  console.log('[profile] Fetching user profile for:', user.email)
        setProfileLoaded(true)
        
        const supabase = createClient()
        
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { data: profile, error: profileError } = await (supabase as any)
          .schema('master_data')
          .from('profiles')
          .select('first_name, last_name, user_platform_id')
          .eq('user_id', user.id)
          .single()

        if (profileError) {
          console.error('Error fetching user profile:', {
            message: profileError.message,
            code: profileError.code,
            details: profileError.details,
            hint: profileError.hint
          })
          return
        }

        if (profile) {
          console.log('[profile] Profile fetched:', profile)
          
          // Combine first_name + last_name
          const fullName = `${profile.first_name || ''} ${profile.last_name || ''}`.trim()
          if (fullName) {
            setUserName(fullName)
            console.log('[profile] Display name set to:', fullName)
          }

          // Note: Avatar is loaded from user.user_metadata.avatar_url (set during upload)

          // Fetch user's actual role
          if (profile.user_platform_id) {
            const userPlatformId = profile.user_platform_id
            
            // Get role assignments
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { data: roleAssignments, error: roleError } = await (supabase as any)
              .schema('master_data')
              .from('user_to_role_assignment')
              .select('platform_role_id')
              .eq('user_platform_id', userPlatformId)

            if (roleError || !roleAssignments || roleAssignments.length === 0) {
              console.log('[profile] No role assignments found')
              return
            }

            // Get role details with display_name
            const roleIds = roleAssignments.map((r: { platform_role_id: number }) => r.platform_role_id)
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const { data: roles, error: rolesError } = await (supabase as any)
              .schema('master_data')
              .from('platform_roles')
              .select('role_name, display_name, privilege_level')
              .in('id', roleIds)
              .order('privilege_level', { ascending: true })

            if (rolesError || !roles || roles.length === 0) {
              console.log('[profile] Could not fetch role details')
              return
            }

            // Use the role with highest privilege (lowest number)
            const primaryRole = roles[0]
            const roleDisplay = primaryRole.display_name || primaryRole.role_name
            setUserRole(roleDisplay)
            console.log('[profile] Role set to:', roleDisplay)
          }
        }
      } catch (error) {
  console.error('Exception fetching user profile:', error)
        setProfileLoaded(false) // Allow retry on error
      }
    }

    fetchUserProfile()
  }, [user?.id, profileLoaded])

  async function handleSignOut() {
    try {
      await signOut()

      // Clear local caches to keep behaviour consistent across apps
      localStorage.clear()
      sessionStorage.clear()

      window.dispatchEvent(new Event('storage'))

      // Redirect to shared auth login
      window.location.href = `http://localhost:8000?t=${Date.now()}`
    } catch (error) {
      console.error('Error signing out:', error)
      // Force redirect even if there's an error
      localStorage.clear()
      sessionStorage.clear()
      window.dispatchEvent(new Event('storage'))
      window.location.href = `http://localhost:8000?t=${Date.now()}`
    }
  }

  function handleAvatarClick() {
    if (uploading) {
      return
    }

    setMenuError(null)
    fileInputRef.current?.click()
  }

  async function handleAvatarUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file || !user) {
      event.target.value = ''
      return
    }

    setUploading(true)
    setMenuError(null)

    try {
      const supabase = createClient()
      const fileExt = file.name.split('.').pop() ?? 'png'
      const filePath = `${user.id}/${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage.from('profile-icons').upload(filePath, file, {
        upsert: true,
        cacheControl: '3600',
      })

      if (uploadError) {
        throw uploadError
      }

      const { data: publicUrlData } = supabase.storage.from('profile-icons').getPublicUrl(filePath)
      const publicUrl = publicUrlData.publicUrl

      // Update auth metadata only (avatar stored in user_metadata)
      const { error: updateError } = await supabase.auth.updateUser({
        data: { avatar_url: publicUrl }
      })

      if (updateError) {
        throw updateError
      }

  console.log('[profile] Avatar uploaded and updated:', publicUrl)

      setMenuError(null)
    } catch (error) {
      console.error('Upload failed:', error)
      setMenuError('Failed to upload image. Please try again.')
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  return (
    <header className="relative z-10 w-full bg-white/90 shadow-sm backdrop-blur">
      <div className="absolute inset-0 bg-gradient-to-r from-sky-200/40 via-white to-amber-200/40" aria-hidden="true" />

      <div className="relative mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href={homeRoute} className="flex items-center gap-3 text-lg font-semibold text-slate-800">
          <FurfieldLogo className="rounded-full" size={52} />
          <span className="hidden sm:inline tracking-wide">{title}</span>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-4">
          {user && (
            <>
              <Link 
                href={homeRoute}
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-sky-100 hover:text-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-300"
              >
                Home
              </Link>
              <div className="relative flex flex-col items-end">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={handleAvatarUpload}
              />

              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  type="button"
                  onClick={handleAvatarClick}
                  className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border border-white/70 bg-white/80 text-sm font-semibold text-slate-600 shadow transition hover:border-sky-200 focus:outline-none focus:ring-2 focus:ring-sky-300 disabled:cursor-not-allowed disabled:opacity-70"
                  aria-label={uploading ? 'Uploading profile image' : 'Upload profile image'}
                  disabled={uploading}
                >
                  {avatarUrl ? (
                    <Image
                      src={avatarUrl}
                      alt="Profile avatar"
                      width={40}
                      height={40}
                      className="h-10 w-10 rounded-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-sky-500 to-emerald-500 text-base font-semibold text-white shadow-inner">
                      {initials}
                    </div>
                  )}
                  {uploading ? (
                    <div className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
                      ...
                    </div>
                  ) : null}
                </button>

                <div className="flex items-center gap-2 px-3 py-1.5">
                  <div className="hidden text-sm text-slate-600 sm:flex sm:flex-col">
                    <span className="font-medium text-slate-700">
                      {displayName}
                    </span>
                    <span className="text-xs text-slate-400">
                      {roleDisplayName}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-slate-700 sm:hidden">
                    {displayName}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const target = encodeURIComponent('http://localhost:3000')
                    window.location.href = `http://localhost:8000?redirect=${target}`
                  }}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-emerald-600 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                  title="Go to Organization Portal"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z" />
                  </svg>
                </button>

                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  title="Sign out"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="h-5 w-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9" />
                  </svg>
                </button>
              </div>

              {menuError ? (
                <p className="mt-2 rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-500 shadow-sm">
                  {menuError}
                </p>
              ) : null}
            </div>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}