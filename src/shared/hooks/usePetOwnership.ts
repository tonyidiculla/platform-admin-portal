import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface PetOwnershipInfo {
  isPetOwner: boolean;
  petsCount: number;
  loading: boolean;
  error: string | null;
}

export const usePetOwnership = (userId?: string) => {
  const [ownershipInfo, setOwnershipInfo] = useState<PetOwnershipInfo>({
    isPetOwner: false,
    petsCount: 0,
    loading: true,
    error: null
  });

  const checkPetOwnership = async (targetUserId: string) => {
    if (!targetUserId) {
      setOwnershipInfo({
        isPetOwner: false,
        petsCount: 0,
        loading: false,
        error: null
      });
      return;
    }

    try {
      setOwnershipInfo(prev => ({ ...prev, loading: true, error: null }));

      // Use the database functions to check pet ownership
      const { data: isPetOwnerResult, error: ownerError } = await supabase
        .rpc('is_user_pet_owner', { user_uuid: targetUserId });

      if (ownerError) throw ownerError;

      const { data: petsCountResult, error: countError } = await supabase
        .rpc('get_user_pets_count', { user_uuid: targetUserId });

      if (countError) throw countError;

      setOwnershipInfo({
        isPetOwner: isPetOwnerResult || false,
        petsCount: petsCountResult || 0,
        loading: false,
        error: null
      });
    } catch (err) {
      setOwnershipInfo({
        isPetOwner: false,
        petsCount: 0,
        loading: false,
        error: err instanceof Error ? err.message : 'Failed to check pet ownership'
      });
    }
  };

  useEffect(() => {
    if (userId) {
      checkPetOwnership(userId);
    } else {
      setOwnershipInfo({
        isPetOwner: false,
        petsCount: 0,
        loading: false,
        error: null
      });
    }
  }, [userId]);

  return {
    ...ownershipInfo,
    refetch: () => userId ? checkPetOwnership(userId) : Promise.resolve()
  };
};

// Utility function to check if a user is a pet owner (for non-hook usage)
export const checkIfUserIsPetOwner = async (userId: string): Promise<boolean> => {
  try {
    const { data, error } = await supabase
      .rpc('is_user_pet_owner', { user_uuid: userId });
    
    if (error) throw error;
    return data || false;
  } catch (error) {
    console.error('Error checking pet ownership:', error);
    return false;
  }
};

// Utility function to get user's pets count (for non-hook usage)
export const getUserPetsCount = async (userId: string): Promise<number> => {
  try {
    const { data, error } = await supabase
      .rpc('get_user_pets_count', { user_uuid: userId });
    
    if (error) throw error;
    return data || 0;
  } catch (error) {
    console.error('Error getting pets count:', error);
    return 0;
  }
};