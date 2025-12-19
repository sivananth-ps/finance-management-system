"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { useFinance } from "@/hooks/use-finance";

export default function HomePage() {
  const router = useRouter();
  const { selectedFinance, isLoading: isFinanceLoading } = useFinance();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      
      if (!session) {
        router.push("/login");
      } else if (!selectedFinance && !isFinanceLoading) {
        router.push("/finance-select");
      } else if (selectedFinance) {
        router.push("/dashboard");
      }
    };

    checkAuth();
  }, [router, selectedFinance, isFinanceLoading]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="animate-pulse text-zinc-500">Loading system...</div>
    </div>
  );
}
