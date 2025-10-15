import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Search, User } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface UserProfile {
  id: string;
  platform_id?: string; // The user platform ID from profiles table
  email: string;
  user_metadata?: {
    first_name?: string;
    last_name?: string;
    phone?: string;
  };
}

interface ManagerSearchModalProps {
  onSelectManager: (manager: UserProfile) => void;
  trigger?: React.ReactNode;
}

export function ManagerSearchModal({ onSelectManager, trigger }: ManagerSearchModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchManagers = async (term: string) => {
    if (term.length < 2) {
      setSearchResults([]);
      return;
    }

    setIsSearching(true);
    try {
      const { data, error } = await supabase.rpc('search_user_profiles', {
        search_term: term,
        limit_count: 10
      });

      if (error) {
        console.error('Search error:', error);
        setSearchResults([]);
      } else {
        console.log('🔍 Search data received:', data);
        console.log('🔍 Data type:', typeof data);
        console.log('🔍 Is array:', Array.isArray(data));
        
        // Handle the response format from the RPC function - use only available data
        let results = [];
        if (data && data.success && Array.isArray(data.data)) {
          results = data.data.map((profile: any) => ({
            id: profile.user_id || profile.id, // This is the platform_id
            platform_id: profile.user_id || profile.id, // Explicitly set platform_id
            email: profile.email || null,
            user_metadata: {
              first_name: profile.first_name || null,
              last_name: profile.last_name || null,
              phone: profile.phone || null // Only include if exists in data
            }
          }));
        } else if (Array.isArray(data)) {
          results = data;
        }
        
        console.log('🔍 Processed results:', results);
        setSearchResults(results);
      }
    } catch (err) {
      console.error('Search exception:', err);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectManager = (manager: UserProfile) => {
    onSelectManager(manager);
    setIsOpen(false);
    setSearchTerm('');
    setSearchResults([]);
  };

  const defaultTrigger = (
    <Button type="button" variant="outline" className="w-full">
      <Search className="w-4 h-4 mr-2" />
      Search for Manager
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Search for Manager</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="manager-search">Search by name or email</Label>
            <Input
              id="manager-search"
              type="text"
              placeholder="Type at least 2 characters..."
              value={searchTerm}
              onChange={(e) => {
                const value = e.target.value;
                setSearchTerm(value);
                searchManagers(value);
              }}
              className="w-full"
            />
          </div>

          {/* Search Results */}
          <div className="max-h-60 overflow-y-auto space-y-2">
            {isSearching && (
              <div className="text-center py-4 text-sm text-gray-500">
                Searching...
              </div>
            )}
            
            {!isSearching && searchTerm.length >= 2 && Array.isArray(searchResults) && searchResults.length === 0 && (
              <div className="text-center py-4 text-sm text-gray-500">
                No managers found
              </div>
            )}

            {Array.isArray(searchResults) && searchResults.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
                onClick={() => handleSelectManager(user)}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-blue-600" />
                  </div>
                  <div>
                    <div className="font-medium text-sm">
                      {/* Only show name if both first_name and last_name exist */}
                      {user.user_metadata?.first_name && user.user_metadata?.last_name 
                        ? `${user.user_metadata.first_name} ${user.user_metadata.last_name}`
                        : user.user_metadata?.first_name || user.user_metadata?.last_name || 'Name not available'
                      }
                    </div>
                    <div className="text-xs text-gray-500">
                      {user.email || 'Email not available'}
                    </div>
                  </div>
                </div>
                <Button size="sm" variant="ghost">
                  Select
                </Button>
              </div>
            ))}
          </div>

          {searchTerm.length < 2 && (
            <div className="text-center py-8 text-sm text-gray-500">
              Type at least 2 characters to search for managers
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}