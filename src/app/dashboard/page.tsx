"use client";

import { useEffect, useState } from "react";
import { useFinance } from "@/providers/finance-provider";
import { supabase } from "@/lib/supabase/client";
import { Navbar } from "@/components/layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  IndianRupee, 
  Clock, 
  CheckCircle2, 
  TrendingUp,
  AlertCircle
} from "lucide-react";
import { toast } from "sonner";

type Stats = {
  totalCustomers: number;
  totalLoan: number;
  totalPaid: number;
  totalPending: number;
};

export default function DashboardPage() {
  const { selectedFinance, isLoading: isFinanceLoading } = useFinance();
  const [stats, setStats] = useState<Stats>({
    totalCustomers: 0,
    totalLoan: 0,
    totalPaid: 0,
    totalPending: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!selectedFinance) return;

      try {
        const { data: customers, error } = await supabase
          .from("customers")
          .select("loan_amount, total_paid, total_pending")
          .eq("finance_id", selectedFinance.id);

        if (error) throw error;

        const totals = (customers || []).reduce(
          (acc, curr) => ({
            totalLoan: acc.totalLoan + Number(curr.loan_amount),
            totalPaid: acc.totalPaid + Number(curr.total_paid),
            totalPending: acc.totalPending + Number(curr.total_pending),
          }),
          { totalLoan: 0, totalPaid: 0, totalPending: 0 }
        );

        setStats({
          totalCustomers: customers?.length || 0,
          ...totals,
        });
      } catch (error) {
        console.error("Error fetching stats:", error);
        toast.error("Failed to load dashboard statistics");
      } finally {
        setIsLoading(false);
      }
    }

    if (selectedFinance) {
      fetchStats();
    }
  }, [selectedFinance]);

  if (isFinanceLoading || isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="animate-pulse text-zinc-500">Loading dashboard...</div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Customers",
      value: stats.totalCustomers,
      icon: Users,
      color: "text-blue-600",
      bg: "bg-blue-100",
    },
    {
      title: "Total Loan Amount",
      value: `₹${stats.totalLoan.toLocaleString()}`,
      icon: IndianRupee,
      color: "text-emerald-600",
      bg: "bg-emerald-100",
    },
    {
      title: "Total Paid",
      value: `₹${stats.totalPaid.toLocaleString()}`,
      icon: CheckCircle2,
      color: "text-indigo-600",
      bg: "bg-indigo-100",
    },
    {
      title: "Total Pending",
      value: `₹${stats.totalPending.toLocaleString()}`,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-100",
    },
  ];

  return (
    <div className="min-h-screen bg-zinc-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Financial Overview</h1>
            <p className="text-zinc-500">Statistics for {selectedFinance?.name}</p>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((stat) => (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <div className={`${stat.bg} p-2 rounded-full`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-zinc-500" />
                  Collection Efficiency
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-4 w-full bg-zinc-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 transition-all duration-1000" 
                    style={{ 
                      width: `${stats.totalLoan > 0 ? (stats.totalPaid / stats.totalLoan) * 100 : 0}%` 
                    }}
                  />
                </div>
                <div className="mt-4 flex justify-between text-sm">
                  <span className="text-zinc-500">Paid: ₹{stats.totalPaid.toLocaleString()}</span>
                  <span className="font-semibold text-emerald-600">
                    {stats.totalLoan > 0 ? ((stats.totalPaid / stats.totalLoan) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-zinc-500" />
                  Pending Dues
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-4 w-full bg-zinc-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500 transition-all duration-1000" 
                    style={{ 
                      width: `${stats.totalLoan > 0 ? (stats.totalPending / stats.totalLoan) * 100 : 0}%` 
                    }}
                  />
                </div>
                <div className="mt-4 flex justify-between text-sm">
                  <span className="text-zinc-500">Pending: ₹{stats.totalPending.toLocaleString()}</span>
                  <span className="font-semibold text-amber-600">
                    {stats.totalLoan > 0 ? ((stats.totalPending / stats.totalLoan) * 100).toFixed(1) : 0}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
