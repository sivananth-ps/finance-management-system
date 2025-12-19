"use client";

import { useEffect, useState, use } from "react";
import { supabase } from "@/lib/supabase/client";
import { Customer, Admin } from "@/types";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { IndianRupee, QrCode, Phone, User, CheckCircle2 } from "lucide-react";
import upiqrcode from "upiqrcode";
import Image from "next/image";

export default function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [qrCode, setQrCode] = useState<string>("");
  const [transactionId, setTransactionId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [overdueAmount, setOverdueAmount] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      const { data: cust, error: custErr } = await supabase
        .from("customers")
        .select("*, finances(name)")
        .eq("id", id)
        .single();

      if (custErr) {
        toast.error("Customer not found");
        return;
      }

      setCustomer(cust);

      const { data: adm, error: admErr } = await supabase
        .from("admins")
        .select("*")
        .eq("finance_id", cust.finance_id)
        .single();

      if (!admErr) {
        setAdmin(adm);
        
        // Generate QR Code
        try {
          const upi = await upiqrcode({
            payeeVPA: adm.upi_id,
            payeeName: adm.name,
            payAmount: cust.monthly_due,
            transactionNote: `Loan Due - ${cust.ml_number}`,
          });
          setQrCode(upi.qr);
        } catch (e) {
          console.error("QR Generation failed", e);
        }
      }

      setLoading(false);
    };

    fetchData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !transactionId) return;

    setSubmitting(true);
    const { error } = await supabase.from("transactions").insert([
      {
        customer_id: customer.id,
        finance_id: customer.finance_id,
        transaction_id: transactionId,
        amount: customer.monthly_due,
        overdue_amount: overdueAmount,
        method: 'QR',
        status: 'pending',
        payment_date: new Date().toISOString()
      }
    ]);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Payment submitted for verification");
      setTransactionId("");
    }
    setSubmitting(false);
  };

  if (loading) return <div className="flex h-screen items-center justify-center">Loading payment details...</div>;
  if (!customer) return <div className="flex h-screen items-center justify-center">Customer not found</div>;

  return (
    <div className="min-h-screen bg-zinc-50 py-12 px-4 dark:bg-zinc-950">
      <div className="max-w-md mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold">Secure Payment</h1>
          <p className="text-zinc-500">Finance: {(customer as any).finances?.name}</p>
        </div>

        <Card className="shadow-xl border-t-4 border-t-primary">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Due Payment</CardTitle>
              <IndianRupee className="h-5 w-5 text-primary" />
            </div>
            <div className="mt-4 p-4 bg-primary/5 rounded-lg border border-primary/10">
              <div className="text-sm text-zinc-500 uppercase tracking-wider font-semibold">Amount to Pay</div>
              <div className="text-4xl font-black text-primary">₹{Number(customer.monthly_due).toLocaleString()}</div>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center dark:bg-zinc-800">
                  <User className="h-4 w-4 text-zinc-500" />
                </div>
                <div>
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-xs text-zinc-500">ML Number: {customer.ml_number}</p>
                </div>
              </div>
              {admin && (
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center dark:bg-zinc-800">
                    <Phone className="h-4 w-4 text-zinc-500" />
                  </div>
                  <div>
                    <p className="font-medium">{admin.name}</p>
                    <p className="text-xs text-zinc-500">Support: {admin.mobile}</p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-col items-center justify-center space-y-4 py-4 border-y border-zinc-100 dark:border-zinc-800">
              <p className="text-sm font-medium flex items-center gap-2">
                <QrCode className="h-4 w-4" /> Scan to Pay with any UPI App
              </p>
              {qrCode ? (
                <div className="bg-white p-4 rounded-xl shadow-inner border">
                  <Image src={qrCode} alt="UPI QR" width={200} height={200} />
                </div>
              ) : (
                <div className="w-[200px] h-[200px] bg-zinc-100 rounded-xl animate-pulse flex items-center justify-center">
                  Generating QR...
                </div>
              )}
              <div className="text-xs text-zinc-400 font-mono">{admin?.upi_id}</div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="txnId">Transaction ID / Ref No.</Label>
                <Input 
                  id="txnId" 
                  placeholder="Enter 12 digit transaction ID" 
                  required 
                  className="font-mono text-center text-lg"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full gap-2 py-6 text-lg" disabled={submitting}>
                {submitting ? "Submitting..." : <><CheckCircle2 className="h-5 w-5" /> Confirm Payment</>}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="bg-zinc-50 dark:bg-zinc-900/50 justify-center">
            <p className="text-[10px] text-zinc-400 uppercase tracking-widest text-center">
              Protected by encrypted financial verification
            </p>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
