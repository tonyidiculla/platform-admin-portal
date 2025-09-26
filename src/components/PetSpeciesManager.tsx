import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { Edit, RefreshCw, PawPrint, ChevronDown, ChevronRight, Plus, Trash2 } from "lucide-react";
import { useSpeciesBreeds } from "@/hooks/useSpeciesBreeds";
import { supabase } from "@/integrations/supabase/client";

interface EditFormData {
  breed_id: string;
  breed_name: string;
  alternative_names: string[];
  size_category: string;
  weight_range_min: number | null;
  weight_range_max: number | null;
  height_range_min: number | null;
  height_range_max: number | null;
  lifespan_min: number | null;
  lifespan_max: number | null;
  temperament_traits: string[];
  energy_level: string;
  exercise_needs: string;
  grooming_requirements: string;
  shedding_level: string;
  training_difficulty: string;
  good_with_children: boolean | null;
  good_with_pets: boolean | null;
  apartment_friendly: boolean | null;
  coat_type: string;
  coat_colors: string[];
}

interface SpeciesFormData {
  name: string;
  scientific_name: string;
  category: string;
  average_lifespan_min: number | null;
  average_lifespan_max: number | null;
  average_weight_min: number | null;
  average_weight_max: number | null;
  size_category: string;
  care_level: string;
  temperament_traits: string[];
  common_health_issues: string[];
  habitat_requirements: string;
  exercise_needs: string;
  grooming_requirements: string;
  description: string;
  origin_region: string;
  conservation_status: string;
  is_domestic: boolean;
}

const PetSpeciesManager = () => {
  const { species, breeds, loading, error, fetchSpecies, fetchBreeds, getBreedsBySpecies } = useSpeciesBreeds();
  const { toast } = useToast();
  
  const [editingBreed, setEditingBreed] = useState<EditFormData | null>(null);
  const [editingSpecies, setEditingSpecies] = useState<SpeciesFormData | null>(null);
  const [editingSpeciesId, setEditingSpeciesId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isEditSpeciesModalOpen, setIsEditSpeciesModalOpen] = useState(false);
  const [isAddSpeciesModalOpen, setIsAddSpeciesModalOpen] = useState(false);
  const [isAddBreedModalOpen, setIsAddBreedModalOpen] = useState(false);
  const [addBreedSpeciesId, setAddBreedSpeciesId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [expandedSpecies, setExpandedSpecies] = useState<Set<string>>(new Set());
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingItem, setDeletingItem] = useState<{type: 'species' | 'breed', id: string, name: string} | null>(null);

  const sizeCategories = [
    { value: "tiny", label: "Tiny (< 5 lbs)" },
    { value: "small", label: "Small (5-25 lbs)" },
    { value: "medium", label: "Medium (25-60 lbs)" },
    { value: "large", label: "Large (60-100 lbs)" },
    { value: "giant", label: "Giant (> 100 lbs)" }
  ];

  const energyLevels = [
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
    { value: "very_high", label: "Very High" }
  ];

  const exerciseNeeds = [
    { value: "minimal", label: "Minimal" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
    { value: "very_high", label: "Very High" }
  ];

  const groomingLevels = [
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" }
  ];

  const sheddingLevels = [
    { value: "minimal", label: "Minimal" },
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" }
  ];

  const trainingDifficulties = [
    { value: "easy", label: "Easy" },
    { value: "moderate", label: "Moderate" },
    { value: "difficult", label: "Difficult" },
    { value: "very_difficult", label: "Very Difficult" }
  ];

  const coatTypes = [
    { value: "short", label: "Short" },
    { value: "medium", label: "Medium" },
    { value: "long", label: "Long" },
    { value: "curly", label: "Curly" },
    { value: "wire", label: "Wire" },
    { value: "double", label: "Double" }
  ];

  const categories = [
    { value: "mammal", label: "Mammal" },
    { value: "bird", label: "Bird" },
    { value: "reptile", label: "Reptile" },
    { value: "amphibian", label: "Amphibian" },
    { value: "fish", label: "Fish" }
  ];

  const careLevels = [
    { value: "low", label: "Low" },
    { value: "moderate", label: "Moderate" },
    { value: "high", label: "High" },
    { value: "expert", label: "Expert" }
  ];

  const conservationStatuses = [
    { value: "least_concern", label: "Least Concern" },
    { value: "near_threatened", label: "Near Threatened" },
    { value: "vulnerable", label: "Vulnerable" },
    { value: "endangered", label: "Endangered" },
    { value: "critically_endangered", label: "Critically Endangered" },
    { value: "extinct_wild", label: "Extinct in the Wild" },
    { value: "extinct", label: "Extinct" }
  ];

  const toggleSpeciesExpansion = (speciesId: string) => {
    const newExpanded = new Set(expandedSpecies);
    if (newExpanded.has(speciesId)) {
      newExpanded.delete(speciesId);
    } else {
      newExpanded.add(speciesId);
    }
    setExpandedSpecies(newExpanded);
  };

  const handleEditBreed = (breed: any) => {
    console.log("🔧 Edit breed clicked:", breed);
    
    setEditingBreed({
      breed_id: breed.id,
      breed_name: breed.name || "",
      alternative_names: breed.alternative_names || [],
      size_category: breed.size_category || "medium",
      weight_range_min: breed.weight_range_min || null,
      weight_range_max: breed.weight_range_max || null,
      height_range_min: breed.height_range_min || null,
      height_range_max: breed.height_range_max || null,
      lifespan_min: breed.lifespan_min || null,
      lifespan_max: breed.lifespan_max || null,
      temperament_traits: breed.temperament_traits || [],
      energy_level: breed.energy_level || "",
      exercise_needs: breed.exercise_needs || "",
      grooming_requirements: breed.grooming_requirements || "",
      shedding_level: breed.shedding_level || "",
      training_difficulty: breed.training_difficulty || "",
      good_with_children: breed.good_with_children || null,
      good_with_pets: breed.good_with_pets || null,
      apartment_friendly: breed.apartment_friendly || null,
      coat_type: breed.coat_type || "",
      coat_colors: breed.coat_colors || []
    });
    setIsEditModalOpen(true);
    console.log("✅ Modal state set to open");
  };

  const handleAddBreed = (speciesId: string) => {
    console.log("➕ Add breed for species:", speciesId);
    setAddBreedSpeciesId(speciesId);
    setEditingBreed({
      breed_id: "", // Will be generated
      breed_name: "",
      alternative_names: [],
      size_category: "medium",
      weight_range_min: null,
      weight_range_max: null,
      height_range_min: null,
      height_range_max: null,
      lifespan_min: null,
      lifespan_max: null,
      temperament_traits: [],
      energy_level: "",
      exercise_needs: "",
      grooming_requirements: "",
      shedding_level: "",
      training_difficulty: "",
      good_with_children: null,
      good_with_pets: null,
      apartment_friendly: null,
      coat_type: "",
      coat_colors: []
    });
    setIsAddBreedModalOpen(true);
  };

  const handleEditSpecies = (species: any) => {
    console.log("🔧 Edit species clicked:", species);
    
    setEditingSpeciesId(species.id);
    setEditingSpecies({
      name: species.name || "",
      scientific_name: species.scientific_name || "",
      category: species.category || "mammal",
      average_lifespan_min: species.average_lifespan_min || null,
      average_lifespan_max: species.average_lifespan_max || null,
      average_weight_min: species.average_weight_min || null,
      average_weight_max: species.average_weight_max || null,
      size_category: species.size_category || "",
      care_level: species.care_level || "",
      temperament_traits: species.temperament_traits || [],
      common_health_issues: species.common_health_issues || [],
      habitat_requirements: species.habitat_requirements || "",
      exercise_needs: species.exercise_needs || "",
      grooming_requirements: species.grooming_requirements || "",
      description: species.description || "",
      origin_region: species.origin_region || "",
      conservation_status: species.conservation_status || "least_concern",
      is_domestic: species.is_domestic !== undefined ? species.is_domestic : true
    });
    setIsEditSpeciesModalOpen(true);
    console.log("✅ Species edit modal state set to open");
  };

  const handleAddSpecies = () => {
    console.log("➕ Add new species");
    setEditingSpecies({
      name: "",
      scientific_name: "",
      category: "mammal",
      average_lifespan_min: null,
      average_lifespan_max: null,
      average_weight_min: null,
      average_weight_max: null,
      size_category: "",
      care_level: "",
      temperament_traits: [],
      common_health_issues: [],
      habitat_requirements: "",
      exercise_needs: "",
      grooming_requirements: "",
      description: "",
      origin_region: "",
      conservation_status: "least_concern",
      is_domestic: true
    });
    setIsAddSpeciesModalOpen(true);
  };

  const handleCloseModal = () => {
    console.log("❌ Closing modal");
    setIsEditModalOpen(false);
    setIsEditSpeciesModalOpen(false);
    setIsAddBreedModalOpen(false);
    setIsAddSpeciesModalOpen(false);
    setEditingBreed(null);
    setEditingSpecies(null);
    setEditingSpeciesId(null);
    setAddBreedSpeciesId(null);
  };

  const handleSaveBreed = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingBreed) return;
    
    setSaving(true);
    console.log("💾 Saving breed:", editingBreed);
    
    try {
      const { data, error } = await supabase.rpc('update_pet_breed_complete', {
        p_breed_id: editingBreed.breed_id,
        p_breed_name: editingBreed.breed_name,
        p_alternative_names: editingBreed.alternative_names.length > 0 ? editingBreed.alternative_names : null,
        p_size_category: editingBreed.size_category || null,
        p_weight_range_min: editingBreed.weight_range_min,
        p_weight_range_max: editingBreed.weight_range_max,
        p_height_range_min: editingBreed.height_range_min,
        p_height_range_max: editingBreed.height_range_max,
        p_lifespan_min: editingBreed.lifespan_min,
        p_lifespan_max: editingBreed.lifespan_max,
        p_temperament_traits: editingBreed.temperament_traits.length > 0 ? editingBreed.temperament_traits : null,
        p_energy_level: editingBreed.energy_level || null,
        p_exercise_needs: editingBreed.exercise_needs || null,
        p_grooming_requirements: editingBreed.grooming_requirements || null,
        p_shedding_level: editingBreed.shedding_level || null,
        p_training_difficulty: editingBreed.training_difficulty || null,
        p_good_with_children: editingBreed.good_with_children,
        p_good_with_pets: editingBreed.good_with_pets,
        p_apartment_friendly: editingBreed.apartment_friendly,
        p_coat_type: editingBreed.coat_type || null,
        p_coat_colors: editingBreed.coat_colors.length > 0 ? editingBreed.coat_colors : null
      });

      if (error) {
        console.error("❌ Update error:", error);
        throw error;
      }

      console.log("✅ Update successful:", data);
      
      // Refresh breeds data
      await fetchBreeds();
      
      toast({
        title: "Success",
        description: "Breed updated successfully",
      });
      
      handleCloseModal();
      
    } catch (error: any) {
      console.error("💥 Save error:", error);
      toast({
        title: "Error",
        description: `Failed to update breed: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSpecies = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingSpecies || !editingSpecies.name?.trim()) {
      toast({
        title: "Error",
        description: "Species name is required",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    console.log("💾 Adding new species:", editingSpecies);
    
    try {
      const { data, error } = await supabase.rpc('add_pet_species_complete', {
        p_species_name: editingSpecies.name.trim(),
        p_scientific_name: editingSpecies.scientific_name?.trim() || null,
        p_category: editingSpecies.category || 'mammal',
        p_average_lifespan_min: editingSpecies.average_lifespan_min,
        p_average_lifespan_max: editingSpecies.average_lifespan_max,
        p_average_weight_min: editingSpecies.average_weight_min,
        p_average_weight_max: editingSpecies.average_weight_max,
        p_size_category: editingSpecies.size_category || null,
        p_care_level: editingSpecies.care_level || null,
        p_temperament_traits: editingSpecies.temperament_traits.length > 0 ? editingSpecies.temperament_traits : null,
        p_common_health_issues: editingSpecies.common_health_issues.length > 0 ? editingSpecies.common_health_issues : null,
        p_habitat_requirements: editingSpecies.habitat_requirements?.trim() || null,
        p_exercise_needs: editingSpecies.exercise_needs || null,
        p_grooming_requirements: editingSpecies.grooming_requirements || null,
        p_description: editingSpecies.description?.trim() || null,
        p_origin_region: editingSpecies.origin_region?.trim() || null,
        p_conservation_status: editingSpecies.conservation_status || null,
        p_is_domestic: editingSpecies.is_domestic
      });

      if (error) {
        console.error("❌ Add species error:", error);
        throw error;
      }

      console.log("✅ Species added successfully:", data);
      
      // Refresh species data
      await fetchSpecies();
      
      toast({
        title: "Success",
        description: "Species added successfully",
      });
      
      handleCloseModal();
      
    } catch (error: any) {
      console.error("💥 Add species error:", error);
      toast({
        title: "Error",
        description: `Failed to add species: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveEditSpecies = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingSpecies || !editingSpecies.name?.trim() || !editingSpeciesId) {
      toast({
        title: "Error",
        description: "Species name and ID are required",
        variant: "destructive",
      });
      return;
    }

    setSaving(true);
    console.log("💾 Updating species:", editingSpecies);
    
    try {
      const { data, error } = await supabase.rpc('update_pet_species_complete', {
        p_species_id: editingSpeciesId,
        p_species_name: editingSpecies.name.trim(),
        p_scientific_name: editingSpecies.scientific_name?.trim() || null,
        p_category: editingSpecies.category || 'mammal',
        p_average_lifespan_min: editingSpecies.average_lifespan_min,
        p_average_lifespan_max: editingSpecies.average_lifespan_max,
        p_average_weight_min: editingSpecies.average_weight_min,
        p_average_weight_max: editingSpecies.average_weight_max,
        p_size_category: editingSpecies.size_category || null,
        p_care_level: editingSpecies.care_level || null,
        p_temperament_traits: editingSpecies.temperament_traits.length > 0 ? editingSpecies.temperament_traits : null,
        p_common_health_issues: editingSpecies.common_health_issues.length > 0 ? editingSpecies.common_health_issues : null,
        p_habitat_requirements: editingSpecies.habitat_requirements?.trim() || null,
        p_exercise_needs: editingSpecies.exercise_needs || null,
        p_grooming_requirements: editingSpecies.grooming_requirements || null,
        p_description: editingSpecies.description?.trim() || null,
        p_origin_region: editingSpecies.origin_region?.trim() || null,
        p_conservation_status: editingSpecies.conservation_status || null,
        p_is_domestic: editingSpecies.is_domestic
      });

      if (error) {
        console.error("❌ Update species error:", error);
        throw error;
      }

      console.log("✅ Species updated successfully:", data);
      
      // Refresh species data
      await fetchSpecies();
      
      toast({
        title: "Success",
        description: "Species updated successfully",
      });
      
      handleCloseModal();
      
    } catch (error: any) {
      console.error("💥 Update species error:", error);
      toast({
        title: "Error",
        description: `Failed to update species: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveNewBreed = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!editingBreed || !addBreedSpeciesId || !editingBreed.breed_name?.trim()) {
      toast({
        title: "Error",
        description: "Breed name and species are required",
        variant: "destructive",
      });
      return;
    }
    
    setSaving(true);
    console.log("💾 Adding new breed:", editingBreed);
    
    try {
      const { data, error } = await supabase.rpc('add_pet_breed', {
        p_species_id: addBreedSpeciesId,
        p_breed_name: editingBreed.breed_name.trim(),
        p_alternative_names: editingBreed.alternative_names.length > 0 ? editingBreed.alternative_names : null,
        p_size_category: editingBreed.size_category || null,
        p_weight_range_min: editingBreed.weight_range_min,
        p_weight_range_max: editingBreed.weight_range_max,
        p_height_range_min: editingBreed.height_range_min,
        p_height_range_max: editingBreed.height_range_max,
        p_lifespan_min: editingBreed.lifespan_min,
        p_lifespan_max: editingBreed.lifespan_max,
        p_temperament_traits: editingBreed.temperament_traits.length > 0 ? editingBreed.temperament_traits : null,
        p_energy_level: editingBreed.energy_level || null,
        p_exercise_needs: editingBreed.exercise_needs || null,
        p_grooming_requirements: editingBreed.grooming_requirements || null,
        p_shedding_level: editingBreed.shedding_level || null,
        p_training_difficulty: editingBreed.training_difficulty || null,
        p_good_with_children: editingBreed.good_with_children,
        p_good_with_pets: editingBreed.good_with_pets,
        p_apartment_friendly: editingBreed.apartment_friendly,
        p_coat_type: editingBreed.coat_type || null,
        p_coat_colors: editingBreed.coat_colors.length > 0 ? editingBreed.coat_colors : null
      });

      if (error) {
        console.error("❌ Add breed error:", error);
        throw error;
      }

      console.log("✅ Breed added successfully:", data);
      
      // Refresh breeds data
      await fetchBreeds();
      
      toast({
        title: "Success",
        description: "Breed added successfully",
      });
      
      handleCloseModal();
      
    } catch (error: any) {
      console.error("💥 Add breed error:", error);
      toast({
        title: "Error",
        description: `Failed to add breed: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteConfirm = (type: 'species' | 'breed', id: string, name: string) => {
    setDeletingItem({ type, id, name });
    setDeleteConfirmOpen(true);
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setDeletingItem(null);
  };

  const handleDeleteExecute = async () => {
    if (!deletingItem) return;

    setSaving(true);
    try {
      let success = false;
      
      if (deletingItem.type === 'breed') {
        const { data, error } = await supabase.rpc('delete_pet_breed', {
          p_breed_id: deletingItem.id
        });
        
        if (error) throw error;
        success = data;
        
        if (success) {
          await fetchBreeds();
          toast({
            title: "Success",
            description: "Breed deleted successfully",
          });
        }
      } else {
        const { data, error } = await supabase.rpc('delete_pet_species', {
          p_species_id: deletingItem.id
        });
        
        if (error) throw error;
        success = data;
        
        if (success) {
          await fetchSpecies();
          await fetchBreeds();
          toast({
            title: "Success", 
            description: "Species deleted successfully",
          });
        }
      }
      
      if (!success) {
        throw new Error("Item not found or could not be deleted");
      }
      
    } catch (error: any) {
      console.error("Delete error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete item",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
      setDeleteConfirmOpen(false);
      setDeletingItem(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <RefreshCw className="h-6 w-6 animate-spin mr-2" />
        <span>Loading species and breeds...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600">Error: {error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <PawPrint className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Species & Breeds Management</h2>
        </div>
        <Button onClick={handleAddSpecies} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          Add Species
        </Button>
      </div>
      
      <div className="space-y-4">
        {species.map((speciesItem) => {
          const speciesBreeds = getBreedsBySpecies(speciesItem.name);
          const isExpanded = expandedSpecies.has(speciesItem.id);
          
          return (
            <Card key={speciesItem.id}>
              <CardHeader className="pb-3">
                <CardTitle 
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => toggleSpeciesExpansion(speciesItem.id)}
                >
                  <div className="flex items-center gap-2">
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                    <span>{speciesItem.name}</span>
                    {speciesItem.scientific_name && (
                      <span className="text-sm font-normal text-muted-foreground italic">
                        ({speciesItem.scientific_name})
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant="secondary">
                      {speciesBreeds.length} breeds
                    </Badge>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAddBreed(speciesItem.id);
                      }}
                      className="h-7 px-2 text-xs"
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Breed
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditSpecies(speciesItem);
                      }}
                      className="h-7 px-2 text-xs"
                    >
                      <Edit className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteConfirm('species', speciesItem.id, speciesItem.name);
                      }}
                      className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardTitle>
                {speciesItem.category && (
                  <CardDescription>
                    Category: {speciesItem.category}
                  </CardDescription>
                )}
              </CardHeader>
              
              {isExpanded && (
                <CardContent>
                  {speciesBreeds.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Breed Name</TableHead>
                          <TableHead>Size Category</TableHead>
                          <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {speciesBreeds.map((breed) => (
                          <TableRow key={breed.id}>
                            <TableCell className="font-medium">
                              {breed.name}
                            </TableCell>
                            <TableCell>
                              {breed.size_category ? (
                                <Badge variant="outline" className="capitalize">
                                  {breed.size_category}
                                </Badge>
                              ) : (
                                <span className="text-muted-foreground">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleEditBreed(breed)}
                                  className="h-8 w-8 p-0"
                                >
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => handleDeleteConfirm('breed', breed.id, breed.name)}
                                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-muted-foreground text-center py-8">
                      No breeds found for this species.
                    </p>
                  )}
                </CardContent>
              )}
            </Card>
          );
        })}
      </div>
      
      {/* Enhanced Edit Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Breed Details</DialogTitle>
          </DialogHeader>
          
          {editingBreed && (
            <form onSubmit={handleSaveBreed} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Basic Information</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="breed_name">Breed Name *</Label>
                    <Input
                      id="breed_name"
                      value={editingBreed.breed_name}
                      onChange={(e) => setEditingBreed({
                        ...editingBreed,
                        breed_name: e.target.value
                      })}
                      placeholder="Enter breed name"
                      required
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="size_category">Size Category</Label>
                    <Select
                      value={editingBreed.size_category}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        size_category: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select size category" />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeCategories.map((category) => (
                          <SelectItem key={category.value} value={category.value}>
                            {category.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="alternative_names">Alternative Names</Label>
                  <Input
                    id="alternative_names"
                    value={editingBreed.alternative_names.join(", ")}
                    onChange={(e) => setEditingBreed({
                      ...editingBreed,
                      alternative_names: e.target.value.split(",").map(name => name.trim()).filter(Boolean)
                    })}
                    placeholder="Enter alternative names separated by commas"
                  />
                </div>
              </div>

              {/* Physical Characteristics */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Physical Characteristics</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="weight_range_min">Weight Range (lbs)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="weight_range_min"
                        type="number"
                        value={editingBreed.weight_range_min || ""}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          weight_range_min: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        placeholder="Min"
                      />
                      <Input
                        type="number"
                        value={editingBreed.weight_range_max || ""}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          weight_range_max: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        placeholder="Max"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="height_range_min">Height Range (inches)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="height_range_min"
                        type="number"
                        value={editingBreed.height_range_min || ""}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          height_range_min: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        placeholder="Min"
                      />
                      <Input
                        type="number"
                        value={editingBreed.height_range_max || ""}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          height_range_max: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        placeholder="Max"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="lifespan_min">Lifespan (years)</Label>
                    <div className="flex gap-2">
                      <Input
                        id="lifespan_min"
                        type="number"
                        value={editingBreed.lifespan_min || ""}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          lifespan_min: e.target.value ? parseInt(e.target.value) : null
                        })}
                        placeholder="Min"
                      />
                      <Input
                        type="number"
                        value={editingBreed.lifespan_max || ""}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          lifespan_max: e.target.value ? parseInt(e.target.value) : null
                        })}
                        placeholder="Max"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="coat_type">Coat Type</Label>
                    <Input
                      id="coat_type"
                      value={editingBreed.coat_type}
                      onChange={(e) => setEditingBreed({
                        ...editingBreed,
                        coat_type: e.target.value
                      })}
                      placeholder="e.g., Double coat, Short, Long"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="coat_colors">Coat Colors</Label>
                  <Input
                    id="coat_colors"
                    value={editingBreed.coat_colors.join(", ")}
                    onChange={(e) => setEditingBreed({
                      ...editingBreed,
                      coat_colors: e.target.value.split(",").map(color => color.trim()).filter(Boolean)
                    })}
                    placeholder="Enter coat colors separated by commas"
                  />
                </div>
              </div>

              {/* Temperament & Behavior */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Temperament & Behavior</h3>
                
                <div>
                  <Label htmlFor="temperament_traits">Temperament Traits</Label>
                  <Input
                    id="temperament_traits"
                    value={editingBreed.temperament_traits.join(", ")}
                    onChange={(e) => setEditingBreed({
                      ...editingBreed,
                      temperament_traits: e.target.value.split(",").map(trait => trait.trim()).filter(Boolean)
                    })}
                    placeholder="e.g., Friendly, Energetic, Loyal"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="energy_level">Energy Level</Label>
                    <Select
                      value={editingBreed.energy_level}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        energy_level: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {energyLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="exercise_needs">Exercise Needs</Label>
                    <Select
                      value={editingBreed.exercise_needs}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        exercise_needs: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select needs" />
                      </SelectTrigger>
                      <SelectContent>
                        {exerciseNeeds.map((need) => (
                          <SelectItem key={need.value} value={need.value}>
                            {need.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="training_difficulty">Training Difficulty</Label>
                    <Select
                      value={editingBreed.training_difficulty}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        training_difficulty: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        {trainingDifficulties.map((difficulty) => (
                          <SelectItem key={difficulty.value} value={difficulty.value}>
                            {difficulty.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Care Requirements */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Care Requirements</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="grooming_requirements">Grooming Requirements</Label>
                    <Select
                      value={editingBreed.grooming_requirements}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        grooming_requirements: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {groomingLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="shedding_level">Shedding Level</Label>
                    <Select
                      value={editingBreed.shedding_level}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        shedding_level: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {sheddingLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Compatibility */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Compatibility</h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="good_with_children"
                      checked={editingBreed.good_with_children === true}
                      onCheckedChange={(checked) => setEditingBreed({
                        ...editingBreed,
                        good_with_children: checked ? true : null
                      })}
                    />
                    <Label htmlFor="good_with_children">Good with Children</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="good_with_pets"
                      checked={editingBreed.good_with_pets === true}
                      onCheckedChange={(checked) => setEditingBreed({
                        ...editingBreed,
                        good_with_pets: checked ? true : null
                      })}
                    />
                    <Label htmlFor="good_with_pets">Good with Pets</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="apartment_friendly"
                      checked={editingBreed.apartment_friendly === true}
                      onCheckedChange={(checked) => setEditingBreed({
                        ...editingBreed,
                        apartment_friendly: checked ? true : null
                      })}
                    />
                    <Label htmlFor="apartment_friendly">Apartment Friendly</Label>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Species Modal */}
      <Dialog open={isEditSpeciesModalOpen} onOpenChange={setIsEditSpeciesModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Species</DialogTitle>
          </DialogHeader>
          
          {editingSpecies && (
            <form onSubmit={handleSaveEditSpecies} className="space-y-6">
              {/* Same form structure as Add Species Modal but with different title and submit handler */}
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Basic Information</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="species_name">Species Name *</Label>
                    <Input
                      id="species_name"
                      value={editingSpecies.name}
                      onChange={(e) => setEditingSpecies({
                        ...editingSpecies,
                        name: e.target.value
                      })}
                      placeholder="Enter species name"
                      required
                      disabled={saving}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="scientific_name">Scientific Name</Label>
                    <Input
                      id="scientific_name"
                      value={editingSpecies.scientific_name}
                      onChange={(e) => setEditingSpecies({
                        ...editingSpecies,
                        scientific_name: e.target.value
                      })}
                      placeholder="Enter scientific name"
                      disabled={saving}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={editingSpecies.category}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        category: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="size_category">Size Category</Label>
                    <Select
                      value={editingSpecies.size_category}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        size_category: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeCategories.map((size) => (
                          <SelectItem key={size.value} value={size.value}>
                            {size.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="care_level">Care Level</Label>
                    <Select
                      value={editingSpecies.care_level}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        care_level: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {careLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Physical Characteristics */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Physical Characteristics</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="average_weight">Average Weight Range (kg)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingSpecies.average_weight_min || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_weight_min: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingSpecies.average_weight_max || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_weight_max: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="average_lifespan">Average Lifespan (years)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingSpecies.average_lifespan_min || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_lifespan_min: e.target.value ? parseInt(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingSpecies.average_lifespan_max || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_lifespan_max: e.target.value ? parseInt(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving}
                >
                  {saving ? "Updating..." : "Update Species"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Species Modal */}
      <Dialog open={isAddSpeciesModalOpen} onOpenChange={setIsAddSpeciesModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Species</DialogTitle>
          </DialogHeader>
          
          {editingSpecies && (
            <form onSubmit={handleSaveSpecies} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Basic Information</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="species_name">Species Name *</Label>
                    <Input
                      id="species_name"
                      value={editingSpecies.name}
                      onChange={(e) => setEditingSpecies({
                        ...editingSpecies,
                        name: e.target.value
                      })}
                      placeholder="Enter species name"
                      required
                      disabled={saving}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="scientific_name">Scientific Name</Label>
                    <Input
                      id="scientific_name"
                      value={editingSpecies.scientific_name}
                      onChange={(e) => setEditingSpecies({
                        ...editingSpecies,
                        scientific_name: e.target.value
                      })}
                      placeholder="Enter scientific name"
                      disabled={saving}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="category">Category *</Label>
                    <Select
                      value={editingSpecies.category}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        category: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((cat) => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="size_category">Size Category</Label>
                    <Select
                      value={editingSpecies.size_category}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        size_category: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeCategories.map((size) => (
                          <SelectItem key={size.value} value={size.value}>
                            {size.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="care_level">Care Level</Label>
                    <Select
                      value={editingSpecies.care_level}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        care_level: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {careLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Physical Characteristics */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Physical Characteristics</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="average_weight">Average Weight Range (kg)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingSpecies.average_weight_min || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_weight_min: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingSpecies.average_weight_max || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_weight_max: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="average_lifespan">Average Lifespan (years)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingSpecies.average_lifespan_min || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_lifespan_min: e.target.value ? parseInt(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingSpecies.average_lifespan_max || ''}
                        onChange={(e) => setEditingSpecies({
                          ...editingSpecies,
                          average_lifespan_max: e.target.value ? parseInt(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Behavior & Care */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Behavior & Care</h3>
                
                <div>
                  <Label htmlFor="temperament_traits">Temperament Traits</Label>
                  <Textarea
                    id="temperament_traits"
                    value={editingSpecies.temperament_traits.join(', ')}
                    onChange={(e) => setEditingSpecies({
                      ...editingSpecies,
                      temperament_traits: e.target.value.split(',').map(trait => trait.trim()).filter(trait => trait.length > 0)
                    })}
                    placeholder="Enter traits separated by commas (e.g., loyal, active, gentle)"
                    disabled={saving}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="exercise_needs">Exercise Needs</Label>
                    <Select
                      value={editingSpecies.exercise_needs}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        exercise_needs: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select needs" />
                      </SelectTrigger>
                      <SelectContent>
                        {exerciseNeeds.map((need) => (
                          <SelectItem key={need.value} value={need.value}>
                            {need.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="grooming_requirements">Grooming Requirements</Label>
                    <Select
                      value={editingSpecies.grooming_requirements}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        grooming_requirements: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {groomingLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Additional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Additional Information</h3>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={editingSpecies.description}
                    onChange={(e) => setEditingSpecies({
                      ...editingSpecies,
                      description: e.target.value
                    })}
                    placeholder="Enter species description"
                    disabled={saving}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="origin_region">Origin Region</Label>
                    <Input
                      id="origin_region"
                      value={editingSpecies.origin_region}
                      onChange={(e) => setEditingSpecies({
                        ...editingSpecies,
                        origin_region: e.target.value
                      })}
                      placeholder="Enter origin region"
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <Label htmlFor="conservation_status">Conservation Status</Label>
                    <Select
                      value={editingSpecies.conservation_status}
                      onValueChange={(value) => setEditingSpecies({
                        ...editingSpecies,
                        conservation_status: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        {conservationStatuses.map((status) => (
                          <SelectItem key={status.value} value={status.value}>
                            {status.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="habitat_requirements">Habitat Requirements</Label>
                  <Textarea
                    id="habitat_requirements"
                    value={editingSpecies.habitat_requirements}
                    onChange={(e) => setEditingSpecies({
                      ...editingSpecies,
                      habitat_requirements: e.target.value
                    })}
                    placeholder="Enter habitat requirements"
                    disabled={saving}
                  />
                </div>

                <div>
                  <Label htmlFor="common_health_issues">Common Health Issues</Label>
                  <Textarea
                    id="common_health_issues"
                    value={editingSpecies.common_health_issues.join(', ')}
                    onChange={(e) => setEditingSpecies({
                      ...editingSpecies,
                      common_health_issues: e.target.value.split(',').map(issue => issue.trim()).filter(issue => issue.length > 0)
                    })}
                    placeholder="Enter health issues separated by commas"
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_domestic"
                    checked={editingSpecies.is_domestic}
                    onCheckedChange={(checked) => setEditingSpecies({
                      ...editingSpecies,
                      is_domestic: checked === true
                    })}
                  />
                  <Label htmlFor="is_domestic">Domestic Species</Label>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving}
                >
                  {saving ? "Adding..." : "Add Species"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Add Breed Modal */}
      <Dialog open={isAddBreedModalOpen} onOpenChange={setIsAddBreedModalOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Breed</DialogTitle>
          </DialogHeader>
          
          {editingBreed && (
            <form onSubmit={handleSaveNewBreed} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Basic Information</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="breed_name">Breed Name *</Label>
                    <Input
                      id="breed_name"
                      value={editingBreed.breed_name}
                      onChange={(e) => setEditingBreed({
                        ...editingBreed,
                        breed_name: e.target.value
                      })}
                      placeholder="Enter breed name"
                      required
                      disabled={saving}
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="size_category">Size Category</Label>
                    <Select
                      value={editingBreed.size_category}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        size_category: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeCategories.map((size) => (
                          <SelectItem key={size.value} value={size.value}>
                            {size.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <Label htmlFor="alternative_names">Alternative Names</Label>
                  <Textarea
                    id="alternative_names"
                    value={editingBreed.alternative_names.join(', ')}
                    onChange={(e) => setEditingBreed({
                      ...editingBreed,
                      alternative_names: e.target.value.split(',').map(name => name.trim()).filter(name => name.length > 0)
                    })}
                    placeholder="Enter alternative names separated by commas"
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Physical Characteristics */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Physical Characteristics</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="weight_range_min">Weight Range (kg)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingBreed.weight_range_min || ''}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          weight_range_min: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingBreed.weight_range_max || ''}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          weight_range_max: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <Label htmlFor="height_range_min">Height Range (cm)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingBreed.height_range_min || ''}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          height_range_min: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingBreed.height_range_max || ''}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          height_range_max: e.target.value ? parseFloat(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="lifespan_min">Lifespan (years)</Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        placeholder="Min"
                        value={editingBreed.lifespan_min || ''}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          lifespan_min: e.target.value ? parseInt(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                      <Input
                        type="number"
                        placeholder="Max"
                        value={editingBreed.lifespan_max || ''}
                        onChange={(e) => setEditingBreed({
                          ...editingBreed,
                          lifespan_max: e.target.value ? parseInt(e.target.value) : null
                        })}
                        disabled={saving}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="coat_type">Coat Type</Label>
                    <Select
                      value={editingBreed.coat_type}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        coat_type: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {coatTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="coat_colors">Coat Colors</Label>
                    <Textarea
                      id="coat_colors"
                      value={editingBreed.coat_colors.join(', ')}
                      onChange={(e) => setEditingBreed({
                        ...editingBreed,
                        coat_colors: e.target.value.split(',').map(color => color.trim()).filter(color => color.length > 0)
                      })}
                      placeholder="Enter colors separated by commas"
                      disabled={saving}
                    />
                  </div>
                </div>
              </div>

              {/* Temperament & Behavior */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Temperament & Behavior</h3>
                
                <div>
                  <Label htmlFor="temperament_traits">Temperament Traits</Label>
                  <Textarea
                    id="temperament_traits"
                    value={editingBreed.temperament_traits.join(', ')}
                    onChange={(e) => setEditingBreed({
                      ...editingBreed,
                      temperament_traits: e.target.value.split(',').map(trait => trait.trim()).filter(trait => trait.length > 0)
                    })}
                    placeholder="Enter traits separated by commas (e.g., loyal, energetic, friendly)"
                    disabled={saving}
                  />
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="energy_level">Energy Level</Label>
                    <Select
                      value={editingBreed.energy_level}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        energy_level: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {energyLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="exercise_needs">Exercise Needs</Label>
                    <Select
                      value={editingBreed.exercise_needs}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        exercise_needs: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select needs" />
                      </SelectTrigger>
                      <SelectContent>
                        {exerciseNeeds.map((need) => (
                          <SelectItem key={need.value} value={need.value}>
                            {need.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="training_difficulty">Training Difficulty</Label>
                    <Select
                      value={editingBreed.training_difficulty}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        training_difficulty: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select difficulty" />
                      </SelectTrigger>
                      <SelectContent>
                        {trainingDifficulties.map((difficulty) => (
                          <SelectItem key={difficulty.value} value={difficulty.value}>
                            {difficulty.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Care Requirements */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Care Requirements</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="grooming_requirements">Grooming Requirements</Label>
                    <Select
                      value={editingBreed.grooming_requirements}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        grooming_requirements: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {groomingLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label htmlFor="shedding_level">Shedding Level</Label>
                    <Select
                      value={editingBreed.shedding_level}
                      onValueChange={(value) => setEditingBreed({
                        ...editingBreed,
                        shedding_level: value
                      })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        {sheddingLevels.map((level) => (
                          <SelectItem key={level.value} value={level.value}>
                            {level.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Compatibility */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium">Compatibility</h3>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="good_with_children"
                      checked={editingBreed.good_with_children === true}
                      onCheckedChange={(checked) => setEditingBreed({
                        ...editingBreed,
                        good_with_children: checked ? true : null
                      })}
                    />
                    <Label htmlFor="good_with_children">Good with Children</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="good_with_pets"
                      checked={editingBreed.good_with_pets === true}
                      onCheckedChange={(checked) => setEditingBreed({
                        ...editingBreed,
                        good_with_pets: checked ? true : null
                      })}
                    />
                    <Label htmlFor="good_with_pets">Good with Pets</Label>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="apartment_friendly"
                      checked={editingBreed.apartment_friendly === true}
                      onCheckedChange={(checked) => setEditingBreed({
                        ...editingBreed,
                        apartment_friendly: checked ? true : null
                      })}
                    />
                    <Label htmlFor="apartment_friendly">Apartment Friendly</Label>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleCloseModal}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saving}
                >
                  {saving ? "Adding..." : "Add Breed"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Deletion</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deletingItem?.type} "{deletingItem?.name}"?
              {deletingItem?.type === 'species' && (
                <span className="block mt-2 text-amber-600 font-medium">
                  ⚠️ Note: You can only delete a species if it has no breeds. Delete all breeds first.
                </span>
              )}
              <span className="block mt-2 text-red-600 font-medium">
                This action cannot be undone.
              </span>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={handleDeleteCancel} disabled={saving}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDeleteExecute}
              disabled={saving}
              className="bg-red-600 hover:bg-red-700 focus:ring-red-600"
            >
              {saving ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PetSpeciesManager;