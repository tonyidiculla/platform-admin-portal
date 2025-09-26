import { useState } from 'react';

interface Pet {
  name: string;
  species: string;
  breed?: string;
  age?: number;
  weight?: number;
  color?: string;
  owner: {
    first_name: string;
    last_name: string;
  };
}

interface PatientOnboardingRecord {
  id: string;
  is_active: boolean;
  consent_verified: boolean;
  onboarded_at: string;
  created_at: string;
  pet: Pet;
}

// Mock data for demonstration
const mockPatients: PatientOnboardingRecord[] = [
  {
    id: '1',
    is_active: true,
    consent_verified: true,
    onboarded_at: '2024-01-15T10:30:00Z',
    created_at: '2024-01-15T10:30:00Z',
    pet: {
      name: 'Buddy',
      species: 'Dog',
      breed: 'Golden Retriever',
      age: 3,
      weight: 28.5,
      color: 'Golden',
      owner: {
        first_name: 'John',
        last_name: 'Smith'
      }
    }
  },
  {
    id: '2',
    is_active: true,
    consent_verified: false,
    onboarded_at: '2024-01-20T14:15:00Z',
    created_at: '2024-01-20T14:15:00Z',
    pet: {
      name: 'Whiskers',
      species: 'Cat',
      breed: 'Persian',
      age: 2,
      weight: 4.2,
      color: 'White',
      owner: {
        first_name: 'Sarah',
        last_name: 'Johnson'
      }
    }
  },
  {
    id: '3',
    is_active: false,
    consent_verified: true,
    onboarded_at: '2024-02-01T09:45:00Z',
    created_at: '2024-02-01T09:45:00Z',
    pet: {
      name: 'Max',
      species: 'Dog',
      breed: 'German Shepherd',
      age: 5,
      weight: 35.0,
      color: 'Brown & Black',
      owner: {
        first_name: 'Michael',
        last_name: 'Davis'
      }
    }
  },
  {
    id: '4',
    is_active: true,
    consent_verified: true,
    onboarded_at: new Date().toISOString(), // Today's record
    created_at: new Date().toISOString(),
    pet: {
      name: 'Luna',
      species: 'Cat',
      breed: 'Maine Coon',
      age: 1,
      weight: 6.8,
      color: 'Gray',
      owner: {
        first_name: 'Emily',
        last_name: 'Brown'
      }
    }
  }
];

export const usePatientOnboarding = () => {
  const [loading] = useState(false);
  const [onboardedPatients] = useState<PatientOnboardingRecord[]>(mockPatients);

  return {
    onboardedPatients,
    loading,
    onboardingData: null,
    startOnboarding: () => {},
    completeOnboarding: () => {}
  };
};
