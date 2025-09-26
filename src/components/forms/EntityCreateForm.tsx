import React, { useState } from 'react';
import HospitalCreateForm from './HospitalCreateForm';
import { Building2, Store, ShoppingCart, Handshake, Settings } from 'lucide-react';

interface EntityCreateFormProps {
  isOpen: boolean;
  onClose: () => void;
  entityType: string;
  organizationId: string;
}

const getEntityIcon = (entityType: string) => {
  switch (entityType) {
    case 'hospital': return Building2;
    case 'store': return Store;
    case 'estore': return ShoppingCart;
    case 'channel_partner': return Handshake;
    case 'system_management': return Settings;
    default: return Building2;
  }
};

const getEntityIdPrefix = (entityType: string) => {
  switch (entityType) {
    case 'hospital': return 'E'; // Entity
    case 'store': return 'E'; // Entity  
    case 'estore': return 'E'; // Entity
    case 'channel_partner': return 'E'; // Entity
    case 'system_management': return 'E'; // Entity
    default: return 'E';
  }
};

export const EntityCreateForm: React.FC<EntityCreateFormProps> = (props) => {
  // Use the enhanced version with module selection
  return <HospitalCreateForm {...props} />;
};

export default EntityCreateForm;