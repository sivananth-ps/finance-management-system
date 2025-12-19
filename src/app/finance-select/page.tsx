"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { useFinance } from "@/providers/finance-provider";
import { useAuth } from "@/providers/auth-provider";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Building2, ArrowRight } from "lucide-react";
import { toast } from "sonner";

type Finance = {
  id: string;
  name: string;
  admin_name: string;
  admin_mobile: string;
  upi_id: string;
};

export default function FinanceSelectPage() {
  const [finances, setFinances] = useState<Finance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { setSelectedFinance } = useFinance();
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    async function fetchFinances() {
      const { data, error } = await supabase
        .from("finances")
        .select("*")
        .order("name");

      if (error) {
        toast.error("Failed to fetch finances");
      } else {
        setFinances(data || []);
      }
      setIsLoading(false);
    }

    if (user) {
      fetchFinances();
    }
  }, [user]);

  const handleSelect = (finance: Finance) => {
    setSelectedFinance(finance);
    toast.success(`Selected ${finance.name}`);
    router.push("/dashboard");
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-pulse text-zinc-500">Loading finances...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Select Finance</h1>
          <p className="text-zinc-500">Choose a finance to manage its data and operations</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {finances.map((finance) => (
            <Card 
              key={finance.id} 
              className="hover:border-primary transition-colors cursor-pointer group"
              onClick={() => handleSelect(finance)}
            >
              <CardHeader className="text-center">
                <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <CardTitle className="text-xl">{finance.name}</CardTitle>
                <CardDescription>Managed by {finance.admin_name}</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" className="w-full group-hover:bg-primary group-hover:text-white transition-colors">
                  Select <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
