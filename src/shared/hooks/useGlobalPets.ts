import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { PetWithOwner } from "./usePets";

export const useGlobalPets = () => {
  const [globalPets, setGlobalPets] = useState<PetWithOwner[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGlobalPets = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔥 Starting to fetch global pets...');
      
      // Fetch all pets using RPC function
      const { data: pets, error: petsError } = await supabase
        .rpc('get_global_pets');

      console.log('🔥 RPC result:', { pets: pets?.length, error: petsError });

      if (petsError) throw petsError;
      
      console.log('Fetched pets with ages:', pets?.slice(0, 3).map(p => ({ name: p.name, age: p.age, date_of_birth: p.date_of_birth })));
      
      // Extract unique user IDs for owner lookup
      const userIds = [...new Set(pets?.map(pet => pet.user_id).filter(Boolean))] as string[];
      let ownersMap: Record<string, any> = {};
      
      // Fetch owner information if there are user IDs
      if (userIds.length > 0) {
        console.log('Fetching owners for user IDs:', userIds.slice(0, 5)); // Debug log
        const { data: owners, error: ownersError } = await supabase
          .rpc('get_global_profiles', { user_ids: userIds });
        
        console.log('Owners query result:', { owners: owners?.slice(0, 3), error: ownersError }); // Debug log
        
        if (ownersError) {
          console.warn('Error fetching owners:', ownersError);
        } else if (owners && owners.length > 0) {
          ownersMap = owners.reduce((acc, owner) => {
            acc[owner.user_id] = {
              ...owner,
              display_name: `${owner.first_name || ''} ${owner.last_name || ''}`.trim() || 'Unknown Owner'
            };
            return acc;
          }, {} as Record<string, any>);
          console.log('Owners mapped:', Object.keys(ownersMap).length, 'profiles'); // Debug log
        } else {
          console.warn('No owners found for user IDs:', userIds.slice(0, 5));
        }
      }
      
      // Get hospital information from pet onboarding records
      const petIds = pets?.map(pet => pet.id).filter(Boolean) || [];
      const { data: onboardingData } = await supabase
        .rpc('get_global_pets_onboarding', { pet_ids: petIds });
      
      const petHospitalMap = new Map(onboardingData?.map(record => [record.pet_id, record.hospital_id]) || []);
      
      // Fetch hospital information
      const hospitalIds = [...new Set(onboardingData?.map(record => record.hospital_id).filter(Boolean))] as string[];
      let hospitalsMap: Record<string, { id: string; name: string }> = {};
      
      if (hospitalIds.length > 0) {
        const { data: hospitals, error: hospitalsError } = await supabase
          .from('global.entity_master_l01' as any)
          .select('entity_id, entity_name')
          .eq('entity_type', 'hospital')
          .in('entity_id', hospitalIds);
        
        if (hospitalsError) {
          console.warn('Error fetching hospitals:', hospitalsError);
        } else if (hospitals) {
          hospitalsMap = (hospitals as any).reduce((acc: any, hospital: any) => {
            acc[hospital.entity_id] = { id: hospital.entity_id, name: hospital.entity_name };
            return acc;
          }, {} as Record<string, { id: string; name: string }>);
        }
      }
      
      // Combine all data with proper owner and hospital information (graceful owner fallback)
      const enrichedPets: PetWithOwner[] = (pets || []).map((pet: any) => {
        const hospitalId = petHospitalMap.get(pet.id);
        const petUserId = pet.user_id as string | null;
        let ownerInfo: any = null;
        if (petUserId) {
          const profile = ownersMap[petUserId];
          if (profile) {
            ownerInfo = profile;
          } else {
            // Fallback owner info derived from pet row fields if available
            const first = pet.owner_first_name || pet.first_name || '';
            const last = pet.owner_last_name || pet.last_name || '';
            const display_name = `${first} ${last}`.trim() || pet.owner_name || pet.email || 'Unknown Owner';
            ownerInfo = {
              user_id: petUserId,
              first_name: first || null,
              last_name: last || null,
              email: pet.owner_email || pet.email || null,
              phone: pet.owner_phone || pet.phone || null,
              display_name
            };
          }
        }
        return {
          ...pet,
          platform_id: pet.pet_platform_id, // Map pet_platform_id to platform_id for compatibility
          display_id: pet.pet_platform_id || pet.id, // Use pet_platform_id instead of platform_id
          owner: ownerInfo,
          hospital: hospitalId ? hospitalsMap[hospitalId as string] || null : null
        };
      }) as unknown as PetWithOwner[];
      
      setGlobalPets(enrichedPets);
    } catch (err) {
      console.error('Error fetching global pets:', err);
      setError(err instanceof Error ? err.message : 'An error occurred while fetching pets');
    } finally {
      setLoading(false);
    }
  };

  const updateGlobalPet = async (petId: string, updateData: any) => {
    try {
      console.log('🔥 Updating pet:', petId, updateData);
      
      const { data, error } = await supabase.rpc('update_global_pet', {
        pet_id: petId,
        pet_name: updateData.name || null,
        pet_species: updateData.species || null,
        pet_breed: updateData.breed || null,
        pet_age: updateData.age || null,
        pet_weight: updateData.weight || null,
        pet_color: updateData.color || null,
        pet_gender: updateData.gender || null,
        pet_microchip_id: updateData.microchip_id || null,
        pet_date_of_birth: updateData.date_of_birth || null
      });

      if (error) {
        console.error('Error updating pet:', error);
        throw error;
      }

      console.log('✅ Pet updated successfully:', data);
      
      // Refresh the pets list to show updated data
      await fetchGlobalPets();
      
      return data;
    } catch (err) {
      console.error('Error in updateGlobalPet:', err);
      throw err;
    }
  };

  useEffect(() => {
    console.log('🔥 useGlobalPets: useEffect triggered, calling fetchGlobalPets...');
    fetchGlobalPets();
  }, []);

  return { 
    globalPets, 
    loading, 
    error, 
    refetch: fetchGlobalPets,
    updatePet: updateGlobalPet
  };
};