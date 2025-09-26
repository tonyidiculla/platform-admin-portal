import React from 'react';
import BaseModuleCRUD from '@/components/modules/BaseModuleCRUD';

const AppModulesCRUD: React.FC = () => {
  return (
    <BaseModuleCRUD 
      moduleTypeKey="app"
      entityName="Module"
      entityNamePlural="Modules"
    />
  );
};

export default AppModulesCRUD;