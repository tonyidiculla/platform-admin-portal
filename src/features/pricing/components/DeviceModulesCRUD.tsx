import React from 'react';
import BaseModuleCRUD from '@/components/modules/BaseModuleCRUD';

const DeviceModulesCRUD: React.FC = () => {
  return (
    <BaseModuleCRUD 
      moduleTypeKey="device"
      entityName="Device"
      entityNamePlural="Devices"
    />
  );
};

export default DeviceModulesCRUD;