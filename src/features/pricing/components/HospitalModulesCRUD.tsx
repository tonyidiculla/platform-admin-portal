import React from 'react';
import BaseModuleCRUD from '@/components/modules/BaseModuleCRUD';

const HospitalModulesCRUD: React.FC = () => {
  return (
    <BaseModuleCRUD 
      moduleTypeKey="hospital"
      entityName="Module"
      entityNamePlural="Modules"
    />
  );
};

export default HospitalModulesCRUD;