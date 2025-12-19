"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/auth-provider";
import { useFinance } from "@/providers/finance-provider";

export default function HomePage() {
  const router = useRouter();
  const { user, isLoading: isAuthLoading } = useAuth();
  const { selectedFinance, isLoading: isFinanceLoading } = useFinance();

  useEffect(() => {
    if (isAuthLoading || isFinanceLoading) return;

    if (!user) {
      router.push("/login");
    } else if (!selectedFinance) {
      router.push("/finance-select");
    } else {
      router.push("/dashboard");
    }
  }, [user, selectedFinance, isAuthLoading, isFinanceLoading, router]);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <div className="animate-pulse text-zinc-500">Loading system...</div>
    </div>
  );
}
