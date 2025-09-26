import { ReactNode } from "react";
import CommonHeader from "./CommonHeader";
import Footer from "./Footer";
import { useFontLoader } from '@/shared/hooks/useFontLoader';

interface SafeLayoutProps {
  children: ReactNode;
}

/**
 * Layout component that doesn't require EntityProvider
 * Suitable for organization-level and platform-level pages
 */
const SafeLayout = ({ children }: SafeLayoutProps) => {
  // Load default font configurations (no entity context needed)
  useFontLoader(null, null);
  console.log("SafeLayout component is rendering with children:", children);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex flex-col">
      <CommonHeader />
      <main className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
};

export default SafeLayout;