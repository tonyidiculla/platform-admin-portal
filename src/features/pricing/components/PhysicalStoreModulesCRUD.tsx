import React from 'react';
import BaseModuleCRUD from '@/components/modules/BaseModuleCRUD';

const PhysicalStoreModulesCRUD: React.FC = () => {
  return (
    <BaseModuleCRUD 
      moduleTypeKey="physical_store"
      entityName="Module"
      entityNamePlural="Modules"
    />
  );
};

export default PhysicalStoreModulesCRUD;