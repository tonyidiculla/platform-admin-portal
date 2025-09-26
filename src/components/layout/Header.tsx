import StandardizedHeader from './StandardizedHeader';

interface PlatformHeaderProps {
  title?: string;
  subtitle?: string;
}

const PlatformHeader = ({ title, subtitle }: PlatformHeaderProps) => {
  return (
    <StandardizedHeader 
      type="platform" 
      title={title} 
      subtitle={subtitle}
      homeRoute="/dashboard"
    />
  );
};

export default PlatformHeader;