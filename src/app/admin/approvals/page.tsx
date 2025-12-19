"use client";

import { useEffect, useState } from "react";
import { useFinance } from "@/providers/finance-provider";
import { supabase } from "@/lib/supabase/client";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, XCircle, Clock, Search, IndianRupee, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";

type Transaction = {
  id: string;
  transaction_id: string;
  amount: number;
  overdue_amount: number;
  status: 'pending' | 'approved';
  payment_date: string;
  method: string;
  customers: {
    name: string;
    ml_number: string;
  };
};

export default function ApprovalsPage() {
  const { selectedFinance } = useFinance();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState<string | null>(null);

  useEffect(() => {
    if (selectedFinance) {
      fetchTransactions();
    }
  }, [selectedFinance]);

  async function fetchTransactions() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("transactions")
        .select(`
          *,
          customers (
            name,
            ml_number
          )
        `)
        .eq("finance_id", selectedFinance?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTransactions(data || []);
    } catch (error) {
      toast.error("Failed to load transactions");
    } finally {
      setIsLoading(false);
    }
  }

  const handleApprove = async (id: string) => {
    setIsProcessing(id);
    try {
      const { error } = await supabase.rpc('approve_transaction', { t_id: id });
      
      if (error) throw error;

      toast.success("Transaction approved successfully");
      fetchTransactions();
    } catch (error: any) {
      toast.error(error.message || "Failed to approve transaction");
    } finally {
      setIsProcessing(null);
    }
  };

  const pendingTransactions = transactions.filter(t => t.status === 'pending');
  const historyTransactions = transactions.filter(t => t.status === 'approved');

  return (
    <div className="min-h-screen bg-zinc-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">Transaction Approvals</h1>
            <p className="text-zinc-500">Verify and approve customer payments for {selectedFinance?.name}</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-500" />
                Pending Approvals ({pendingTransactions.length})
              </CardTitle>
              <CardDescription>Transactions awaiting your verification</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-zinc-500">
                        Loading transactions...
                      </TableCell>
                    </TableRow>
                  ) : pendingTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-zinc-500">
                        No pending transactions.
                      </TableCell>
                    </TableRow>
                  ) : (
                    pendingTransactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell>
                          <div className="font-medium text-zinc-900">{tx.customers.name}</div>
                          <div className="text-xs text-zinc-500">ML: {tx.customers.ml_number}</div>
                        </TableCell>
                        <TableCell className="font-mono text-sm">{tx.transaction_id}</TableCell>
                        <TableCell>
                          <div className="font-medium">₹{Number(tx.amount).toLocaleString()}</div>
                          {Number(tx.overdue_amount) > 0 && (
                            <div className="text-xs text-amber-600">Incl. ₹{tx.overdue_amount} fine</div>
                          )}
                        </TableCell>
                        <TableCell className="text-sm">
                          {format(new Date(tx.payment_date), 'MMM d, h:mm a')}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button 
                            size="sm" 
                            onClick={() => handleApprove(tx.id)}
                            disabled={isProcessing === tx.id}
                            className="bg-emerald-600 hover:bg-emerald-700"
                          >
                            {isProcessing === tx.id ? "Approving..." : "Approve"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                Approval History
              </CardTitle>
              <CardDescription>Recently approved transactions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyTransactions.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-8 text-zinc-500">
                        No history found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    historyTransactions.map((tx) => (
                      <TableRow key={tx.id}>
                        <TableCell>
                          <div className="font-medium text-zinc-900">{tx.customers.name}</div>
                          <div className="text-xs text-zinc-500">ML: {tx.customers.ml_number}</div>
                        </TableCell>
                        <TableCell className="font-mono text-sm text-zinc-500">{tx.transaction_id}</TableCell>
                        <TableCell>₹{Number(tx.amount).toLocaleString()}</TableCell>
                        <TableCell>
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                            Approved
                          </span>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
