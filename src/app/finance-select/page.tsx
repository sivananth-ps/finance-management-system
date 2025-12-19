"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { useFinance } from "@/hooks/use-finance";
import { Finance } from "@/types";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

export default function FinanceSelectPage() {
  const [finances, setFinances] = useState<Finance[]>([]);
  const [loading, setLoading] = useState(true);
  const { setSelectedFinance } = useFinance();
  const router = useRouter();

  useEffect(() => {
    const fetchFinances = async () => {
      const { data, error } = await supabase
        .from("finances")
        .select("*")
        .order("name");

      if (error) {
        toast.error("Failed to load finances");
      } else {
        setFinances(data || []);
      }
      setLoading(false);
    };

    fetchFinances();
  }, []);

  const handleSelect = (finance: Finance) => {
    setSelectedFinance(finance);
    toast.success(`Selected ${finance.name}`);
    router.push("/dashboard");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-50 p-6 dark:bg-zinc-950">
      <div className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">Select Finance</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">Choose a finance entity to manage its operations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full max-w-6xl">
        {finances.map((finance) => (
          <Card 
            key={finance.id} 
            className="group cursor-pointer border-2 transition-all hover:border-primary hover:shadow-xl dark:bg-zinc-900"
            onClick={() => handleSelect(finance)}
          >
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="rounded-full bg-primary/10 p-3 group-hover:bg-primary/20 transition-colors">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <CardTitle className="text-2xl font-bold group-hover:text-primary transition-colors">
                {finance.name}
              </CardTitle>
              <CardDescription className="mt-2 text-sm text-zinc-500">
                Manage customers, loans, and collections for {finance.name}
              </CardDescription>
              <div className="mt-6 flex items-center text-sm font-medium text-primary">
                Enter Dashboard <ArrowRight className="ml-2 h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
