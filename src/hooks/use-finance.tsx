"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Finance } from '@/types';

interface FinanceContextType {
  selectedFinance: Finance | null;
  setSelectedFinance: (finance: Finance | null) => void;
  isLoading: boolean;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [selectedFinance, setSelectedFinance] = useState<Finance | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('selectedFinance');
    if (stored) {
      try {
        setSelectedFinance(JSON.parse(stored));
      } catch (e) {
        localStorage.removeItem('selectedFinance');
      }
    }
    setIsLoading(false);
  }, []);

  const updateFinance = (finance: Finance | null) => {
    setSelectedFinance(finance);
    if (finance) {
      localStorage.setItem('selectedFinance', JSON.stringify(finance));
    } else {
      localStorage.removeItem('selectedFinance');
    }
  };

  return (
    <FinanceContext.Provider value={{ selectedFinance, setSelectedFinance: updateFinance, isLoading }}>
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
