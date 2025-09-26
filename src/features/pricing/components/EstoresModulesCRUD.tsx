import React from 'react';
import BaseModuleCRUD from '@/components/modules/BaseModuleCRUD';

const EstoresModulesCRUD: React.FC = () => {
  return (
    <BaseModuleCRUD 
      moduleTypeKey="estore"
      entityName="Module"
      entityNamePlural="Modules"
    />
  );
};

export default EstoresModulesCRUD;