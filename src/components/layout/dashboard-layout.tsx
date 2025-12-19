"use client";

import { useFinance } from "@/hooks/use-finance";
import { Sidebar } from "./sidebar";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { selectedFinance, isLoading } = useFinance();
  const router = useRouter();

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
      } else if (!selectedFinance && !isLoading) {
        router.push("/finance-select");
      }
    };
    checkAuth();
  }, [selectedFinance, isLoading, router]);

  if (isLoading || (!selectedFinance && typeof window !== 'undefined')) {
    return null;
  }

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-black overflow-hidden">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
