import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-card border-t border-border py-6 mt-8">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-center gap-3">
          <span className="text-sm text-muted-foreground">Powered by</span>
          <img 
            src="/lovable-uploads/6795f4e7-5c91-4327-bb9c-6b4aca37e90b.png" 
            alt="Furfield"
            className="h-6 w-auto"
          />
        </div>
      </div>
    </footer>
  );
};

export default Footer;