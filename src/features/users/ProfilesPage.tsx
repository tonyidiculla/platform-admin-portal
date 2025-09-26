import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Search, User, Mail, Phone, MapPin, Calendar, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { useProfiles } from '@/shared/hooks/useProfiles';
import PetOwnerBadge from '@/components/PetOwnerBadge';

const PlatformProfiles = () => {
  const { profiles, loading, error } = useProfiles();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);

  const filteredProfiles = profiles.filter(profile => {
    const searchLower = searchTerm.toLowerCase();
    const matchesSearch = !searchTerm || [
      profile.first_name,
      profile.last_name,
      profile.email,
      profile.phone,
      profile.user_platform_id,
      profile.city,
      profile.state,
      profile.country
    ].some(field => 
      field && field.toString().toLowerCase().includes(searchLower)
    );

    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'active' && profile.is_active) ||
      (filterStatus === 'inactive' && !profile.is_active) ||
      (filterStatus === 'approved' && profile.is_approved) ||
      (filterStatus === 'pending' && !profile.is_approved);

    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (profile: Profile) => {
    if (!profile.is_active) {
      return <Badge variant="secondary">Inactive</Badge>;
    }
    if (!profile.is_approved) {
      return <Badge variant="destructive">Pending Approval</Badge>;
    }
    return <Badge variant="default">Active</Badge>;
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading profiles...</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardContent className="flex items-center justify-center h-64">
            <div className="text-center text-red-600">
              <p>Error loading profiles: {error}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Platform User Profiles</h1>
          <p className="text-muted-foreground">
            Manage user profiles across the platform ({profiles.length} total)
          </p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search profiles by name, email, phone, ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Profiles</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="pending">Pending Approval</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Profiles Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            User Profiles ({filteredProfiles.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Platform ID</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Pet Owner</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredProfiles.map((profile) => (
                  <TableRow key={profile.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <div className="font-medium">
                            {profile.first_name} {profile.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {profile.email}
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono">
                        {profile.user_platform_id}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        {profile.phone && (
                          <div className="flex items-center gap-1 text-sm">
                            <Phone className="h-3 w-3" />
                            {profile.phone}
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-sm">
                          <Mail className="h-3 w-3" />
                          {profile.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <MapPin className="h-3 w-3" />
                        <div>
                          {profile.city && profile.state ? 
                            `${profile.city}, ${profile.state}` : 
                            profile.country
                          }
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {getStatusBadge(profile)}
                    </TableCell>
                    <TableCell>
                      <PetOwnerBadge userId={profile.user_id} showCount />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm">
                        <Calendar className="h-3 w-3" />
                        {format(new Date(profile.created_at), 'MMM dd, yyyy')}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedProfile(profile)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Profile Details</DialogTitle>
                          </DialogHeader>
                          <ProfileDetails profile={selectedProfile} />
                        </DialogContent>
                      </Dialog>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {filteredProfiles.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No profiles found matching your filters.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

const ProfileDetails = ({ profile }: { profile: Profile | null }) => {
  if (!profile) return null;

  return (
    <div className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">Full Name</label>
          <p className="text-sm">{profile.first_name} {profile.last_name}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Platform ID</label>
          <p className="text-sm font-mono">{profile.user_platform_id}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Email</label>
          <p className="text-sm">{profile.email}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Phone</label>
          <p className="text-sm">{profile.phone || 'Not provided'}</p>
        </div>
      </div>

      {/* Address Information */}
      <div>
        <label className="text-sm font-medium text-muted-foreground">Address</label>
        <div className="space-y-1 text-sm">
          {profile.address && <p>{profile.address}</p>}
          <p>
            {[profile.city, profile.state, profile.postal_code].filter(Boolean).join(', ')}
          </p>
          <p>{profile.country}</p>
        </div>
      </div>

      {/* Emergency Contact */}
      {(profile.emergency_contact_name || profile.emergency_contact_phone) && (
        <div>
          <label className="text-sm font-medium text-muted-foreground">Emergency Contact</label>
          <div className="space-y-1 text-sm">
            {profile.emergency_contact_name && <p>{profile.emergency_contact_name}</p>}
            {profile.emergency_contact_phone && <p>{profile.emergency_contact_phone}</p>}
          </div>
        </div>
      )}

      {/* Preferences & Consent */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-muted-foreground">Preferred Language</label>
          <p className="text-sm">{profile.preferred_language}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Marketing Consent</label>
          <Badge variant={profile.marketing_consent ? "default" : "secondary"}>
            {profile.marketing_consent ? "Granted" : "Not granted"}
          </Badge>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Profile Status</label>
          <div className="flex gap-2">
            <Badge variant={profile.is_active ? "default" : "secondary"}>
              {profile.is_active ? "Active" : "Inactive"}
            </Badge>
            <Badge variant={profile.is_approved ? "default" : "destructive"}>
              {profile.is_approved ? "Approved" : "Pending"}
            </Badge>
          </div>
        </div>
        <div>
          <label className="text-sm font-medium text-muted-foreground">Pet Owner</label>
          <PetOwnerBadge userId={profile.user_id} showCount />
        </div>
      </div>

      {/* Notes */}
      {profile.notes && (
        <div>
          <label className="text-sm font-medium text-muted-foreground">Notes</label>
          <p className="text-sm">{profile.notes}</p>
        </div>
      )}

      {/* Timestamps */}
      <div className="grid grid-cols-2 gap-4 text-xs text-muted-foreground">
        <div>
          <label className="font-medium">Created</label>
          <p>{format(new Date(profile.created_at), 'PPpp')}</p>
        </div>
        <div>
          <label className="font-medium">Last Updated</label>
          <p>{format(new Date(profile.updated_at), 'PPpp')}</p>
        </div>
      </div>
    </div>
  );
};

export default PlatformProfiles;