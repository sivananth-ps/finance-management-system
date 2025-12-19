"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useFinance } from "@/hooks/use-finance";
import { supabase } from "@/lib/supabase/client";
import { Transaction } from "@/types";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Check, X, Eye, ExternalLink, Calendar, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ApprovalsPage() {
  const { selectedFinance } = useFinance();
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingOverdue, setEditingOverdue] = useState<string | null>(null);
  const [newOverdue, setNewOverdue] = useState<string>("0");

  const handleApprove = async (transaction: any) => {
    try {
      // 1. Update transaction status and overdue amount
      const finalOverdue = editingOverdue === transaction.id ? Number(newOverdue) : Number(transaction.overdue_amount);
      
      const { error: txnErr } = await supabase
        .from("transactions")
        .update({ 
          status: 'approved',
          overdue_amount: finalOverdue
        })
        .eq("id", transaction.id);

      if (txnErr) throw txnErr;

      // 2. Update customer record
      const customer = transaction.customers;
      const totalPaid = Number(customer.total_paid) + Number(transaction.amount) + finalOverdue;
      
      const { error: custErr } = await supabase
        .from("customers")
        .update({
          paid_months: customer.paid_months + 1,
          total_paid: totalPaid,
          total_pending: Number(customer.total_pending) - Number(transaction.amount)
        })
        .eq("id", transaction.customer_id);

      if (custErr) throw custErr;

      toast.success("Transaction approved successfully");
      setEditingOverdue(null);
      fetchPending();
    } catch (error: any) {
      toast.error(error.message || "Failed to approve transaction");
    }
  };

  useEffect(() => {
    fetchPending();
  }, [selectedFinance]);

  const handleApprove = async (transaction: any) => {
    try {
      // 1. Update transaction status
      const { error: txnErr } = await supabase
        .from("transactions")
        .update({ status: 'approved' })
        .eq("id", transaction.id);

      if (txnErr) throw txnErr;

      // 2. Update customer record
      const customer = transaction.customers;
      const { error: custErr } = await supabase
        .from("customers")
        .update({
          paid_months: customer.paid_months + 1,
          total_paid: Number(customer.total_paid) + Number(transaction.amount),
          total_pending: Number(customer.total_pending) - Number(transaction.amount)
        })
        .eq("id", transaction.customer_id);

      if (custErr) throw custErr;

      toast.success("Transaction approved successfully");
      fetchPending();
    } catch (error: any) {
      toast.error(error.message || "Failed to approve transaction");
    }
  };

  const handleReject = async (id: string) => {
    const { error } = await supabase
      .from("transactions")
      .delete() // Or update to 'rejected' status if you add it to the schema
      .eq("id", id);

    if (error) {
      toast.error("Failed to reject transaction");
    } else {
      toast.success("Transaction rejected/deleted");
      fetchPending();
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Pending Approvals</h1>
          <p className="text-zinc-500">Verify and approve customer payments for {selectedFinance?.name}</p>
        </div>

        <div className="rounded-xl border bg-white shadow-sm dark:bg-zinc-900 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 dark:bg-zinc-800/50">
                <TableHead>Customer</TableHead>
                <TableHead>Transaction ID</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Method</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                    Loading transactions...
                  </TableCell>
                </TableRow>
              ) : transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-zinc-500">
                    No pending approvals
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((txn) => (
                  <TableRow key={txn.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-medium text-zinc-900 dark:text-zinc-100">{txn.customers?.name}</span>
                        <span className="text-xs text-zinc-500 font-mono">{txn.customers?.ml_number}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="font-mono text-[10px] bg-zinc-50">
                        {txn.transaction_id}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-semibold text-emerald-600">
                      <div className="flex flex-col">
                        <span>₹{Number(txn.amount).toLocaleString()}</span>
                        {editingOverdue === txn.id ? (
                          <div className="flex items-center gap-1 mt-1">
                            <span className="text-[10px] text-zinc-500">Overdue:</span>
                            <Input 
                              className="h-6 w-16 text-[10px] px-1" 
                              type="number"
                              value={newOverdue}
                              onChange={(e) => setNewOverdue(e.target.value)}
                            />
                            <Button size="icon" variant="ghost" className="h-5 w-5" onClick={() => handleApprove(txn)}>
                              <Check className="h-3 w-3 text-emerald-500" />
                            </Button>
                          </div>
                        ) : (
                          <button 
                            className="text-[10px] text-rose-500 hover:underline text-left"
                            onClick={() => {
                              setEditingOverdue(txn.id);
                              setNewOverdue(txn.overdue_amount.toString());
                            }}
                          >
                            + ₹{txn.overdue_amount} overdue
                          </button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs text-zinc-500">
                      {new Date(txn.payment_date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-[10px] uppercase">
                        {txn.method}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 gap-1 border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:text-emerald-700"
                          onClick={() => handleApprove(txn)}
                        >
                          <Check className="h-3.5 w-3.5" /> Approve
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="h-8 gap-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => handleReject(txn.id)}
                        >
                          <X className="h-3.5 w-3.5" /> Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </DashboardLayout>
  );
}
