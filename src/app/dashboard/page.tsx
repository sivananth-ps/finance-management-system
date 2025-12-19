"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useFinance } from "@/hooks/use-finance";
import { supabase } from "@/lib/supabase/client";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Users, IndianRupee, Clock, CheckCircle2 } from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

export default function DashboardPage() {
  const { selectedFinance } = useFinance();
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalLoan: 0,
    totalCollected: 0,
    totalPending: 0,
    pendingApprovals: 0
  });

  useEffect(() => {
    if (!selectedFinance) return;

    const fetchStats = async () => {
      // Fetch stats for the selected finance
      const { data: customers } = await supabase
        .from("customers")
        .select("loan_amount, total_paid, total_pending")
        .eq("finance_id", selectedFinance.id);

      const { count: pendingCount } = await supabase
        .from("transactions")
        .select("*", { count: 'exact', head: true })
        .eq("finance_id", selectedFinance.id)
        .eq("status", "pending");

      if (customers) {
        const totals = customers.reduce((acc, curr) => ({
          totalLoan: acc.totalLoan + Number(curr.loan_amount),
          totalCollected: acc.totalCollected + Number(curr.total_paid),
          totalPending: acc.totalPending + Number(curr.total_pending)
        }), { totalLoan: 0, totalCollected: 0, totalPending: 0 });

        setStats({
          totalCustomers: customers.length,
          totalLoan: totals.totalLoan,
          totalCollected: totals.totalCollected,
          totalPending: totals.totalPending,
          pendingApprovals: pendingCount || 0
        });
      }
    };

    fetchStats();
  }, [selectedFinance]);

  const chartData = [
    { name: 'Total Loan', amount: stats.totalLoan },
    { name: 'Collected', amount: stats.totalCollected },
    { name: 'Pending', amount: stats.totalPending },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Overview</h1>
          <p className="text-zinc-500">Financial summary for {selectedFinance?.name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Customers</CardTitle>
              <Users className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalCustomers}</div>
              <p className="text-xs text-zinc-500">Active loan holders</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Loan Amount</CardTitle>
              <IndianRupee className="h-4 w-4 text-zinc-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats.totalLoan.toLocaleString()}</div>
              <p className="text-xs text-zinc-500">Principal amount disbursed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.totalLoan > 0 
                  ? ((stats.totalCollected / (stats.totalCollected + stats.totalPending)) * 100).toFixed(1) 
                  : 0}%
              </div>
              <p className="text-xs text-zinc-500">₹{stats.totalCollected.toLocaleString()} collected</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
              <Clock className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.pendingApprovals}</div>
              <p className="text-xs text-zinc-500">Transactions awaiting review</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Financial Performance</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis tickFormatter={(val) => `₹${val/1000}k`} />
                  <Tooltip 
                    formatter={(val: number) => `₹${val.toLocaleString()}`}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="col-span-1">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => window.location.href='/customers'}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-all hover:bg-zinc-50 hover:border-primary dark:hover:bg-zinc-900"
              >
                <Users className="h-8 w-8 text-primary" />
                <span className="text-sm font-medium">Add Customer</span>
              </button>
              <button 
                onClick={() => window.location.href='/admin/approvals'}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed p-6 transition-all hover:bg-zinc-50 hover:border-primary dark:hover:bg-zinc-900"
              >
                <ClipboardCheck className="h-8 w-8 text-primary" />
                <span className="text-sm font-medium">Verify Payments</span>
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
