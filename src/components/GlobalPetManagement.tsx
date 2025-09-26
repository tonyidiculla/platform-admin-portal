import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useGlobalPets } from '@/shared/hooks/useGlobalPets';
import { useSpeciesBreeds } from '@/shared/hooks/useSpeciesBreeds';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Search, RefreshCw, Eye, Edit, Trash2, ArrowRightLeft, Settings, ChevronUp, ChevronDown } from 'lucide-react';

const GlobalPetManagement: React.FC = () => {
  const { globalPets, loading, error, refetch: refetchGlobalPets, updatePet } = useGlobalPets();
  const { species, breeds, getBreedsBySpecies } = useSpeciesBreeds();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState<string>('name');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [transferModalOpen, setTransferModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [selectedPet, setSelectedPet] = useState<any>(null);
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedNewOwner, setSelectedNewOwner] = useState<any>(null);
  const [editValues, setEditValues] = useState<{ 
    name: string; 
    species: string; 
    breed?: string; 
    age?: number; 
    weight?: number; 
    color?: string; 
    gender?: string; 
    microchip_id?: string; 
    date_of_birth?: string;
    owner_phone?: string;
  }>({ 
    name: '', 
    species: '', 
    breed: '', 
    age: undefined, 
    weight: undefined, 
    color: '', 
    gender: '', 
    microchip_id: '', 
    date_of_birth: '', 
    owner_phone: '' 
  });

  const handleViewPet = (pet: any) => {
    setSelectedPet(pet);
    setViewModalOpen(true);
  };

  const handleEditPet = (pet: any) => {
    setSelectedPet(pet);
    setEditValues({ 
      name: pet.name || '', 
      species: pet.species || '', 
      breed: pet.breed || '', 
      age: pet.age,
      weight: pet.weight,
      color: pet.color || '',
      gender: pet.gender || '',
      microchip_id: pet.microchip_id || '',
      date_of_birth: pet.date_of_birth || '',
      owner_phone: pet.owner_phone || ''
    });
    setEditModalOpen(true);
  };

  const handleDeletePet = (pet: any) => {
    setSelectedPet(pet);
    setDeleteConfirmOpen(true);
  };

  const handleTransferPet = (pet: any) => {
    setSelectedPet(pet);
    setNewOwnerEmail('');
    setSearchResults([]);
    setSelectedNewOwner(null);
    setTransferModalOpen(true);
  };

  const searchUsers = async (searchTerm: string) => {
    if (!searchTerm.trim()) {
      setSearchResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      const { data, error } = await supabase.rpc('search_global_users', {
        search_term: searchTerm.trim()
      });

      if (error) {
        console.error('Error searching users:', error);
        toast({
          title: 'Search Error',
          description: 'Failed to search for users. Please try again.',
          variant: 'destructive'
        });
        return;
      }

      setSearchResults(data || []);
    } catch (err) {
      console.error('Error in searchUsers:', err);
    } finally {
      setSearchLoading(false);
    }
  };

  const handleOwnerSearch = (value: string) => {
    setNewOwnerEmail(value);
    setSelectedNewOwner(null);
    searchUsers(value);
  };

  const selectNewOwner = (user: any) => {
    setSelectedNewOwner(user);
    setNewOwnerEmail(user.email);
    setSearchResults([]);
  };

  const handleTransferSubmit = () => {
    if (!selectedNewOwner || !selectedPet) return;
    
    toast({
      title: 'Pet Transfer',
      description: `Transferring ${selectedPet.name} to ${selectedNewOwner.full_name || selectedNewOwner.email}`,
    });
    
    setTransferModalOpen(false);
    setSelectedPet(null);
    setNewOwnerEmail('');
    setSelectedNewOwner(null);
    setSearchResults([]);
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (column: string) => {
    if (sortColumn !== column) return null;
    return sortDirection === 'asc' ? (
      <ChevronUp className="h-4 w-4 ml-1" />
    ) : (
      <ChevronDown className="h-4 w-4 ml-1" />
    );
  };

  // Filter and sort pets
  const filteredAndSortedPets = globalPets
    .filter(pet =>
      pet.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.species?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.gender?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (pet.owner as any)?.display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner?.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner?.state?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.owner?.country?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pet.platform_id?.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortColumn) {
        case 'name':
          aValue = a.name?.toLowerCase() || '';
          bValue = b.name?.toLowerCase() || '';
          break;
        case 'species':
          aValue = `${a.species || ''} ${a.breed || ''}`.toLowerCase();
          bValue = `${b.species || ''} ${b.breed || ''}`.toLowerCase();
          break;
        case 'age':
          aValue = a.age || 0;
          bValue = b.age || 0;
          break;
        case 'owner':
          aValue = (a.owner as any)?.display_name?.toLowerCase() || 
                   `${a.owner?.first_name || ''} ${a.owner?.last_name || ''}`.trim().toLowerCase() || 
                   a.owner?.email?.toLowerCase() || '';
          bValue = (b.owner as any)?.display_name?.toLowerCase() || 
                   `${b.owner?.first_name || ''} ${b.owner?.last_name || ''}`.trim().toLowerCase() || 
                   b.owner?.email?.toLowerCase() || '';
          break;
        case 'location':
          aValue = `${a.owner?.city || ''} ${a.owner?.state || ''} ${a.owner?.country || ''}`.trim().toLowerCase();
          bValue = `${b.owner?.city || ''} ${b.owner?.state || ''} ${b.owner?.country || ''}`.trim().toLowerCase();
          break;
        default:
          return 0;
      }
      
      if (typeof aValue === 'string' && typeof bValue === 'string') {
        return sortDirection === 'asc' 
          ? aValue.localeCompare(bValue)
          : bValue.localeCompare(aValue);
      } else {
        return sortDirection === 'asc' 
          ? aValue - bValue
          : bValue - aValue;
      }
    });

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Global Pet Management</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              Loading pets...
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded mb-4"></div>
            <div className="space-y-3">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Global Pet Management</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center text-red-500">Error loading pets: {error}</div>
        </CardContent>
      </Card>
    );
  }

  // Helper to format age from value or DOB
  const getAgeDisplay = (pet: any) => {
    if (pet?.age !== null && pet?.age !== undefined) {
      return String(pet.age);
    }
    const dob = pet?.date_of_birth ? new Date(pet.date_of_birth) : null;
    if (!dob || isNaN(dob.getTime())) return 'N/A';
    const now = new Date();
    let years = now.getFullYear() - dob.getFullYear();
    let months = now.getMonth() - dob.getMonth();
    if (now.getDate() < dob.getDate()) months -= 1;
    if (months < 0) { years -= 1; months += 12; }
    if (years > 0 && months > 0) return `${years}y ${months}m`;
    if (years > 0) return `${years}y`;
    return `${months}m`;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>Global Pet Management</CardTitle>
            <Button onClick={() => {
              console.log('Refreshing pets data...');
              refetchGlobalPets();
            }} variant="outline" size="sm" disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search pets by name, species, gender, owner, location, or ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-full border rounded-md"
              />
            </div>

            {/* Pets Table */}
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50 select-none"
                      onClick={() => handleSort('name')}
                    >
                      <div className="flex items-center">
                        Pet Name
                        {getSortIcon('name')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50 select-none"
                      onClick={() => handleSort('species')}
                    >
                      <div className="flex items-center">
                        Species/Breed
                        {getSortIcon('species')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50 select-none"
                      onClick={() => handleSort('age')}
                    >
                      <div className="flex items-center">
                        Age
                        {getSortIcon('age')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50 select-none"
                      onClick={() => handleSort('owner')}
                    >
                      <div className="flex items-center">
                        Owner
                        {getSortIcon('owner')}
                      </div>
                    </TableHead>
                    <TableHead 
                      className="cursor-pointer hover:bg-muted/50 select-none"
                      onClick={() => handleSort('location')}
                    >
                      <div className="flex items-center">
                        Location
                        {getSortIcon('location')}
                      </div>
                    </TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredAndSortedPets.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                        {searchTerm ? 'No pets found matching your search.' : 'No pets found.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredAndSortedPets.map((pet) => (
                      <TableRow key={pet.id} className="hover:bg-muted/50">
                        <TableCell className="font-medium">
                          <div>
                            <div>{pet.name}</div>
                            <code className="text-xs bg-muted px-1 py-0.5 rounded text-muted-foreground">
                              {pet.platform_id || 'No ID'}
                            </code>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div>{pet.species}{pet.breed && ` • ${pet.breed}`}</div>
                            {pet.gender && (
                              <div className="text-xs text-muted-foreground">{pet.gender}</div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          {getAgeDisplay(pet)}
                        </TableCell>
                        <TableCell>
                          {pet.owner ? ((pet.owner as any).display_name || `${pet.owner.first_name || ''} ${pet.owner.last_name || ''}`.trim() || pet.owner.email || 'N/A') : 'N/A'}
                        </TableCell>
                        <TableCell>
                          {pet.owner && (pet.owner.city || pet.owner.state || pet.owner.country) 
                            ? `${pet.owner.city || ''}${pet.owner.city && pet.owner.state ? ', ' : ''}${pet.owner.state || ''}${(pet.owner.city || pet.owner.state) && pet.owner.country ? ', ' : ''}${pet.owner.country || ''}`.replace(/^,\s*|,\s*$/g, '') 
                            : 'N/A'}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0"
                                aria-label="Pet actions"
                              >
                                <Settings className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48 bg-background border shadow-md z-50">
                              <DropdownMenuItem
                                onClick={() => handleViewPet(pet)}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <Eye className="h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleEditPet(pet)}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <Edit className="h-4 w-4" />
                                Edit Pet
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleTransferPet(pet)}
                                className="flex items-center gap-2 cursor-pointer"
                              >
                                <ArrowRightLeft className="h-4 w-4" />
                                Transfer Ownership
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => handleDeletePet(pet)}
                                className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                                Delete Pet
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Transfer Pet Modal */}
      <Dialog open={transferModalOpen} onOpenChange={setTransferModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Transfer Pet Ownership</DialogTitle>
          </DialogHeader>
          <div className="space-y-6">
            {/* Pet Details Section */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <h3 className="font-semibold mb-3">Pet Details</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Pet Name</Label>
                  <div className="font-medium">{selectedPet?.name || 'N/A'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Platform ID</Label>
                  <div className="font-mono text-sm">{selectedPet?.platform_id || 'No ID'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Species</Label>
                  <div>{selectedPet?.species || 'N/A'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Breed</Label>
                  <div>{selectedPet?.breed || 'N/A'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Age</Label>
                  <div>{selectedPet?.age ? `${selectedPet.age} years` : 'N/A'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Gender</Label>
                  <div>{selectedPet?.gender || 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* Current Owner Section */}
            <div className="bg-muted/30 p-4 rounded-lg">
              <h3 className="font-semibold mb-3">Current Owner</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Owner Name</Label>
                  <div className="font-medium">
                    {selectedPet?.owner ? ((selectedPet.owner as any).display_name || `${selectedPet.owner.first_name || ''} ${selectedPet.owner.last_name || ''}`.trim() || selectedPet.owner.email || 'N/A') : 'N/A'}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Owner Platform ID</Label>
                  <div className="font-mono text-sm">{selectedPet?.owner?.user_platform_id || selectedPet?.owner?.user_id || 'No ID'}</div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Contact Phone</Label>
                  <div>{selectedPet?.owner_phone || 'N/A'}</div>
                </div>
              </div>
            </div>

            {/* New Owner Search Section */}
            <div>
              <h3 className="font-semibold mb-3">New Owner</h3>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="owner-search">Search for New Owner</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="owner-search"
                      type="text"
                      value={newOwnerEmail}
                      onChange={(e) => handleOwnerSearch(e.target.value)}
                      placeholder="Search by email, name, or platform ID..."
                      className="pl-10"
                    />
                    {searchLoading && (
                      <RefreshCw className="absolute right-3 top-3 h-4 w-4 text-muted-foreground animate-spin" />
                    )}
                  </div>
                </div>
                
                {/* Selected New Owner Display */}
                {selectedNewOwner && (
                  <div className="border rounded-lg p-3 bg-green-50 border-green-200">
                    <div className="text-sm text-green-800 mb-2 font-medium">Selected New Owner:</div>
                    <div className="space-y-1">
                      <div className="font-medium">{selectedNewOwner.full_name}</div>
                      <div className="text-sm text-muted-foreground">{selectedNewOwner.email}</div>
                      <div className="text-xs text-muted-foreground">Platform ID: {selectedNewOwner.user_platform_id}</div>
                    </div>
                  </div>
                )}
                
                {/* Search Results */}
                {newOwnerEmail && !selectedNewOwner && searchResults.length > 0 && (
                  <div className="border rounded-lg p-3 bg-muted/20 max-h-60 overflow-y-auto">
                    <div className="text-sm text-muted-foreground mb-2">Search Results:</div>
                    <div className="space-y-2">
                      {searchResults.map((user) => (
                        <div 
                          key={user.user_id}
                          className="p-2 bg-background rounded border cursor-pointer hover:bg-muted/50 transition-colors"
                          onClick={() => selectNewOwner(user)}
                        >
                          <div className="font-medium">{user.full_name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                          <div className="text-xs text-muted-foreground">Platform ID: {user.user_platform_id}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* No Results Message */}
                {newOwnerEmail && !selectedNewOwner && !searchLoading && searchResults.length === 0 && newOwnerEmail.length > 2 && (
                  <div className="border rounded-lg p-3 bg-muted/20">
                    <div className="text-sm text-muted-foreground">No users found matching "{newOwnerEmail}"</div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button variant="outline" onClick={() => {
                setTransferModalOpen(false);
                setNewOwnerEmail('');
                setSearchResults([]);
                setSelectedNewOwner(null);
              }}>
                Cancel
              </Button>
              <Button 
                onClick={handleTransferSubmit}
                disabled={!selectedNewOwner}
              >
                Transfer Pet
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Pet Modal */}
      <Dialog open={viewModalOpen} onOpenChange={setViewModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Pet Details</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Name</Label>
              <Input value={selectedPet?.name || ''} disabled />
            </div>
            <div>
              <Label>Platform ID</Label>
              <Input value={selectedPet?.platform_id || 'No ID'} disabled />
            </div>
            <div>
              <Label>Species</Label>
              <Input value={selectedPet?.species || ''} disabled />
            </div>
            <div>
              <Label>Breed</Label>
              <Input value={selectedPet?.breed || ''} disabled />
            </div>
            <div>
              <Label>Age</Label>
              <Input value={selectedPet?.age ?? ''} disabled />
            </div>
            <div>
              <Label>Weight (kg)</Label>
              <Input value={selectedPet?.weight ?? ''} disabled />
            </div>
            <div>
              <Label>Color</Label>
              <Input value={selectedPet?.color || ''} disabled />
            </div>
            <div>
              <Label>Gender</Label>
              <Input value={selectedPet?.gender || ''} disabled />
            </div>
            <div>
              <Label>Microchip ID</Label>
              <Input value={selectedPet?.microchip_id || ''} disabled />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <Input value={selectedPet?.date_of_birth || ''} disabled />
            </div>
            <div>
              <Label>Owner Phone</Label>
              <Input value={selectedPet?.owner_phone || ''} disabled />
            </div>
            <div>
              <Label>Owner</Label>
              <Input value={selectedPet?.owner ? `${selectedPet.owner.first_name} ${selectedPet.owner.last_name}` : 'N/A'} disabled />
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Pet Modal */}
      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Pet</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <Label>Name</Label>
              <Input
                value={editValues.name}
                onChange={(e) => setEditValues((v) => ({ ...v, name: e.target.value }))}
              />
            </div>
            <div>
              <Label>Species</Label>
              <select
                value={editValues.species}
                onChange={(e) => setEditValues((v) => ({ ...v, species: e.target.value, breed: '' }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">Select species</option>
                {species.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label>Breed</Label>
              <select
                value={editValues.breed || ''}
                onChange={(e) => setEditValues((v) => ({ ...v, breed: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
                disabled={!editValues.species}
              >
                <option value="">Select breed</option>
                {editValues.species && getBreedsBySpecies(editValues.species).map((breed) => (
                  <option key={breed.id} value={breed.name}>
                    {breed.name}
                  </option>
                ))}
              </select>
              {!editValues.species && (
                <div className="text-xs text-muted-foreground mt-1">Select a species first</div>
              )}
            </div>
            <div>
              <Label>Age (years)</Label>
              <Input
                type="number"
                value={editValues.age ?? ''}
                onChange={(e) => setEditValues((v) => ({ ...v, age: Number(e.target.value) }))}
              />
            </div>
            <div>
              <Label>Weight (kg)</Label>
              <Input
                type="number"
                step="0.1"
                value={editValues.weight ?? ''}
                onChange={(e) => setEditValues((v) => ({ ...v, weight: Number(e.target.value) }))}
              />
            </div>
            <div>
              <Label>Color</Label>
              <Input
                value={editValues.color || ''}
                onChange={(e) => setEditValues((v) => ({ ...v, color: e.target.value }))}
              />
            </div>
            <div>
              <Label>Gender</Label>
              <select
                value={editValues.gender || ''}
                onChange={(e) => setEditValues((v) => ({ ...v, gender: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="">Select gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <Label>Microchip ID</Label>
              <Input
                value={editValues.microchip_id || ''}
                onChange={(e) => setEditValues((v) => ({ ...v, microchip_id: e.target.value }))}
              />
            </div>
            <div>
              <Label>Date of Birth</Label>
              <Input
                type="date"
                value={editValues.date_of_birth || ''}
                onChange={(e) => setEditValues((v) => ({ ...v, date_of_birth: e.target.value }))}
              />
            </div>
            <div>
              <Label>Owner Phone</Label>
              <Input
                value={editValues.owner_phone || ''}
                onChange={(e) => setEditValues((v) => ({ ...v, owner_phone: e.target.value }))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditModalOpen(false)}>Cancel</Button>
            <Button onClick={async () => {
              try {
                if (!selectedPet?.id) {
                  toast({ title: 'Error', description: 'No pet selected for update', variant: 'destructive' });
                  return;
                }
                
                await updatePet(selectedPet.id, editValues);
                toast({ title: 'Success', description: `Updated ${editValues.name}` });
                setEditModalOpen(false);
              } catch (error) {
                console.error('Error updating pet:', error);
                toast({ 
                  title: 'Error', 
                  description: 'Failed to update pet. Please try again.', 
                  variant: 'destructive' 
                });
              }
            }}>Save</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete pet?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete {selectedPet?.name ?? 'this pet'}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => {
              toast({ title: 'Deleted', description: `${selectedPet?.name ?? 'Pet'} deleted` });
              setDeleteConfirmOpen(false);
              setSelectedPet(null);
              refetchGlobalPets();
            }}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default GlobalPetManagement;