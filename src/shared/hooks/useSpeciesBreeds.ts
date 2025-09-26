import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface Species {
  id: string;
  name: string;
  scientific_name?: string;
  category?: string;
  average_lifespan_min?: number;
  average_lifespan_max?: number;
  average_weight_min?: number;
  average_weight_max?: number;
  size_category?: string;
  care_level?: string;
  temperament_traits?: string[];
  common_health_issues?: string[];
  habitat_requirements?: string;
  exercise_needs?: string;
  grooming_requirements?: string;
  description?: string;
  origin_region?: string;
  conservation_status?: string;
  is_domestic?: boolean;
}

export interface Breed {
  id: string;
  species_id: string;
  name: string;
  species_name: string;
  alternative_names?: string[];
  size_category?: string;
  weight_range_min?: number;
  weight_range_max?: number;
  height_range_min?: number;
  height_range_max?: number;
  lifespan_min?: number;
  lifespan_max?: number;
  temperament_traits?: string[];
  energy_level?: string;
  exercise_needs?: string;
  grooming_requirements?: string;
  shedding_level?: string;
  training_difficulty?: string;
  good_with_children?: boolean;
  good_with_pets?: boolean;
  apartment_friendly?: boolean;
  coat_type?: string;
  coat_colors?: string[];
}

export const useSpeciesBreeds = () => {
  const [species, setSpecies] = useState<Species[]>([]);
  const [breeds, setBreeds] = useState<Breed[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSpecies = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase.rpc('get_pet_species_detailed');
      
      if (error) {
        console.error('Error fetching species:', error);
        throw error;
      }
      
      setSpecies(data || []);
    } catch (err) {
      console.error('Error in fetchSpecies:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch species');
    } finally {
      setLoading(false);
    }
  };

  const fetchBreeds = async (speciesName?: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const { data, error } = await supabase.rpc('get_pet_breeds_detailed', {
        species_name: speciesName || null
      });
      
      if (error) {
        console.error('Error fetching breeds:', error);
        throw error;
      }
      
      setBreeds(data || []);
    } catch (err) {
      console.error('Error in fetchBreeds:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch breeds');
    } finally {
      setLoading(false);
    }
  };

  const getBreedsBySpecies = (speciesName: string): Breed[] => {
    return breeds.filter(breed => 
      breed.species_name.toLowerCase() === speciesName.toLowerCase()
    );
  };

  useEffect(() => {
    fetchSpecies();
    fetchBreeds(); // Fetch all breeds initially
  }, []);

  return {
    species,
    breeds,
    loading,
    error,
    fetchSpecies,
    fetchBreeds,
    getBreedsBySpecies
  };
};