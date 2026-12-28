import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  readBusinessConfig,
  writeBusinessConfig,
  type BusinessConfig,
} from '../config/business';

interface BusinessContextType {
  business: BusinessConfig;
  saveBusiness: (next: BusinessConfig) => void;
}

const BusinessContext = createContext<BusinessContextType | undefined>(undefined);

export const BusinessProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [business, setBusiness] = useState<BusinessConfig>(() => readBusinessConfig());

  useEffect(() => {
    const sync = () => setBusiness(readBusinessConfig());
    window.addEventListener('business-config-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('business-config-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const saveBusiness = useCallback((next: BusinessConfig) => {
    writeBusinessConfig(next);
    setBusiness(readBusinessConfig());
  }, []);

  const value = useMemo(() => ({ business, saveBusiness }), [business, saveBusiness]);

  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>;
};

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error('useBusiness must be used within a BusinessProvider');
  }
  return context;
}
