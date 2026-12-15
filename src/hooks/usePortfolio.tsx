import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { PortfolioDataBundle } from '../types/portfolio';
import {
  fallbackPortfolio,
  loadPublicPortfolio,
  readCachedPortfolio,
  type DataSource,
} from '../services/portfolioService';

interface PortfolioContextValue {
  data: PortfolioDataBundle;
  source: DataSource;
  isLoading: boolean;
  refresh: () => Promise<void>;
}

const PortfolioContext = createContext<PortfolioContextValue | undefined>(undefined);

export const PortfolioProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const cached = readCachedPortfolio();
  const [data, setData] = useState<PortfolioDataBundle>(cached ?? fallbackPortfolio);
  const [source, setSource] = useState<DataSource>(cached ? 'cache' : 'fallback');
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    const result = await loadPublicPortfolio();
    setData(result.data);
    setSource(result.source);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <PortfolioContext.Provider value={{ data, source, isLoading, refresh }}>
      {children}
    </PortfolioContext.Provider>
  );
};

export function usePortfolio(): PortfolioContextValue {
  const ctx = useContext(PortfolioContext);
  if (!ctx) throw new Error('usePortfolio must be used within a PortfolioProvider');
  return ctx;
}
