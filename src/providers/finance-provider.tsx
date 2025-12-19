'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'

type Finance = {
  id: string
  name: string
  admin_name: string
  admin_mobile: string
  upi_id: string
}

type FinanceContextType = {
  selectedFinance: Finance | null
  setSelectedFinance: (finance: Finance | null) => void
  isLoading: boolean
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined)

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const [selectedFinance, setSelectedFinanceState] = useState<Finance | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

    useEffect(() => {
      const storedFinance = localStorage.getItem('selectedFinance')
      if (storedFinance) {
        try {
          const parsedFinance = JSON.parse(storedFinance) as Finance
          // Verify if the stored finance still exists in the database
          supabase
            .from('finances')
            .select('id')
            .eq('id', parsedFinance.id)
            .single()
            .then(({ data, error }) => {
              if (error || !data) {
                console.warn('Stored finance no longer exists, clearing selection')
                setSelectedFinance(null)
              } else {
                setSelectedFinanceState(parsedFinance)
              }
              setIsLoading(false)
            })
        } catch (e) {
          console.error('Failed to parse stored finance', e)
          setIsLoading(false)
        }
      } else {
        setIsLoading(false)
      }
    }, [])

  const setSelectedFinance = (finance: Finance | null) => {
    setSelectedFinanceState(finance)
    if (finance) {
      localStorage.setItem('selectedFinance', JSON.stringify(finance))
    } else {
      localStorage.removeItem('selectedFinance')
    }
  }

  return (
    <FinanceContext.Provider value={{ selectedFinance, setSelectedFinance, isLoading }}>
      {children}
    </FinanceContext.Provider>
  )
}

export function useFinance() {
  const context = useContext(FinanceContext)
  if (context === undefined) {
    throw new Error('useFinance must be used within a FinanceProvider')
  }
  return context
}
