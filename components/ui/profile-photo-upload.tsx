'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Camera, Upload, User, X } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { supabase } from '@/lib/supabase/client'

export function ProfilePhotoUpload() {
  const { user, profile, updateProfile } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const getUserInitials = () => {
    if (profile?.first_name || profile?.last_name) {
      return `${profile.first_name?.[0] || ''}${profile.last_name?.[0] || ''}`.toUpperCase()
    }
    return user?.email?.[0]?.toUpperCase() || 'U'
  }

  const getUserDisplayName = () => {
    if (profile?.first_name || profile?.last_name) {
      return `${profile.first_name || ''} ${profile.last_name || ''}`.trim()
    }
    return user?.email || 'User'
  }

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    // Validate file type
    if (!file.type.startsWith('image/')) {
      alert('Please select an image file')
      return
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreviewUrl(e.target?.result as string)
    }
    reader.readAsDataURL(file)
  }

  const handleUpload = async () => {
    if (!previewUrl || !user) return

    setUploading(true)
    try {
      // Convert preview URL to blob
      const response = await fetch(previewUrl)
      const blob = await response.blob()
      
      // Create file name
      const fileExt = blob.type.split('/')[1]
      const fileName = `${user.id}/avatar.${fileExt}`

      // Upload to Supabase Storage
      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(fileName, blob, {
          cacheControl: '3600',
          upsert: true
        })

      if (error) throw error

      // Get public URL
      const { data: publicUrlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      // Update profile with avatar URL
      await updateProfile({ 
        icon_storage: publicUrlData.publicUrl 
      })

      setIsOpen(false)
      setPreviewUrl(null)
    } catch (error) {
      console.error('Error uploading avatar:', error)
      alert('Failed to upload profile photo')
    } finally {
      setUploading(false)
    }
  }

  const removePhoto = async () => {
    if (!user) return

    setUploading(true)
    try {
      // Remove from profile
      await updateProfile({ icon_storage: null })
      
      // Optionally remove from storage
      const fileName = `${user.id}/avatar.jpg`
      await supabase.storage
        .from('avatars')
        .remove([fileName])

      setIsOpen(false)
      setPreviewUrl(null)
    } catch (error) {
      console.error('Error removing avatar:', error)
      alert('Failed to remove profile photo')
    } finally {
      setUploading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <div className="relative cursor-pointer group">
          <Avatar className="h-8 w-8 border-2 border-white shadow-sm">
            <AvatarImage 
              src={profile?.icon_storage || undefined} 
              alt={getUserDisplayName()}
            />
            <AvatarFallback className="bg-blue-500 text-white text-xs font-medium">
              {getUserInitials()}
            </AvatarFallback>
          </Avatar>
          <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 rounded-full flex items-center justify-center transition-all">
            <Camera className="h-3 w-3 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Update Profile Photo</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Current/Preview Photo */}
          <div className="flex justify-center">
            <Avatar className="h-24 w-24">
              <AvatarImage 
                src={previewUrl || profile?.icon_storage || undefined} 
                alt={getUserDisplayName()}
              />
              <AvatarFallback className="bg-blue-500 text-white text-2xl font-medium">
                {getUserInitials()}
              </AvatarFallback>
            </Avatar>
          </div>

          {/* Upload Controls */}
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="flex-1"
              >
                <Upload className="h-4 w-4 mr-2" />
                Select Photo
              </Button>
              
              {(profile?.icon_storage || previewUrl) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={previewUrl ? () => setPreviewUrl(null) : removePhoto}
                  disabled={uploading}
                  className="text-red-600 hover:text-red-700"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {previewUrl && (
              <Button
                onClick={handleUpload}
                disabled={uploading}
                className="w-full"
              >
                {uploading ? 'Uploading...' : 'Save Photo'}
              </Button>
            )}
          </div>

          <div className="text-xs text-gray-500 text-center">
            Supported formats: JPG, PNG, GIF (max 5MB)
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}