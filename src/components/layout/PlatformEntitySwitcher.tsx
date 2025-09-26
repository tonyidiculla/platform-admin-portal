import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronDown } from 'lucide-react';

const UniversalEntitySwitcher = () => {
  return (
    <Button variant="outline" className="flex items-center gap-2">
      <span>Platform Admin</span>
      <ChevronDown className="h-4 w-4" />
    </Button>
  );
};

export default UniversalEntitySwitcher;