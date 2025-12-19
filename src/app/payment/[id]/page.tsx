"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { IndianRupee, QrCode, Phone, User, Calendar, AlertCircle, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import upiqr from "upiqr";

type Customer = {
  id: string;
  name: string;
  ml_number: string;
  monthly_due: number;
  due_date: number;
  finance_id: string;
};

type Finance = {
  id: string;
  name: string;
  admin_name: string;
  admin_mobile: string;
  upi_id: string;
};

export default function PaymentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [finance, setFinance] = useState<Finance | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [overdueAmount, setOverdueAmount] = useState(0);
  const [lateDays, setLateDays] = useState(0);
  const [transactionId, setTransactionId] = useState("");
  const [qrCodeData, setQrCodeData] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const { data: customerData, error: customerError } = await supabase
          .from("customers")
          .select("*")
          .eq("id", id)
          .single();

        if (customerError) throw customerError;
        setCustomer(customerData);

        const { data: financeData, error: financeError } = await supabase
          .from("finances")
          .select("*")
          .eq("id", customerData.finance_id)
          .single();

        if (financeError) throw financeError;
        setFinance(financeData);

        // Calculate late days and overdue amount
        const today = new Date();
        const currentMonthDueDate = new Date(today.getFullYear(), today.getMonth(), customerData.due_date);
        
        if (today > currentMonthDueDate) {
          const diffTime = Math.abs(today.getTime() - currentMonthDueDate.getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          setLateDays(diffDays);
          // Simple logic: ₹10 per day late, can be overridden by admin later
          setOverdueAmount(diffDays * 10);
        }

        // Generate QR Code
        const totalAmount = Number(customerData.monthly_due) + (today > currentMonthDueDate ? diffDays * 10 : 0);
        const upiUrl = await upiqr({
          payeeVPA: financeData.upi_id,
          payeeName: financeData.admin_name,
          amount: totalAmount.toString(),
          transactionNote: `ML:${customerData.ml_number} Due`,
        });
        setQrCodeData(upiUrl.qr);

      } catch (error) {
        console.error("Error fetching payment data:", error);
        toast.error("Failed to load payment details");
      } finally {
        setIsLoading(false);
      }
    }

    fetchData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customer || !finance || !transactionId) return;

    setIsSubmitting(true);
    try {
      const totalAmount = Number(customer.monthly_due) + overdueAmount;

      const { error } = await supabase.from("transactions").insert({
        customer_id: customer.id,
        finance_id: finance.id,
        transaction_id: transactionId,
        amount: totalAmount,
        overdue_amount: overdueAmount,
        late_days: lateDays,
        method: "QR",
        status: "pending",
      });

      if (error) throw error;

      toast.success("Transaction submitted for approval");
      router.push("/dashboard");
    } catch (error: any) {
      toast.error(error.message || "Failed to submit transaction");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="animate-pulse text-zinc-500">Generating payment session...</div>
        </div>
      </div>
    );
  }

  if (!customer || !finance) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <Navbar />
        <div className="flex items-center justify-center h-[calc(100vh-64px)]">
          <div className="text-zinc-500 text-center">
            <AlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
            <p>Customer not found or access denied.</p>
          </div>
        </div>
      </div>
    );
  }

  const totalPayable = Number(customer.monthly_due) + overdueAmount;

  return (
    <div className="min-h-screen bg-zinc-50 pb-12">
      <Navbar />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
                <CardDescription>Verify customer and amount</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-lg">
                  <User className="w-5 h-5 text-zinc-400" />
                  <div>
                    <p className="text-sm text-zinc-500 uppercase tracking-wider font-semibold">Customer</p>
                    <p className="font-medium text-zinc-900">{customer.name}</p>
                    <p className="text-xs text-zinc-500">ML NO: {customer.ml_number}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-zinc-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-zinc-400" />
                  <div>
                    <p className="text-sm text-zinc-500 uppercase tracking-wider font-semibold">Due Date</p>
                    <p className="font-medium text-zinc-900">{customer.due_date}th of every month</p>
                  </div>
                </div>
                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Monthly Due</span>
                    <span>₹{Number(customer.monthly_due).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-500">Overdue Amount ({lateDays} days)</span>
                    <div className="flex items-center gap-2">
                      <Input 
                        type="number" 
                        className="w-20 h-7 py-0 px-2 text-right" 
                        value={overdueAmount}
                        onChange={(e) => setOverdueAmount(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                    <span>Total Payable</span>
                    <span className="text-primary">₹{totalPayable.toLocaleString()}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Admin Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">{finance.admin_name}</p>
                    <p className="text-sm text-zinc-500">{finance.name}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-medium">{finance.admin_mobile}</p>
                    <p className="text-sm text-zinc-500">Mobile Number</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-2 border-primary/20">
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  <QrCode className="w-5 h-5" />
                  Scan to Pay
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center gap-6">
                {qrCodeData ? (
                  <div className="p-4 bg-white rounded-xl shadow-inner border">
                    <img src={qrCodeData} alt="UPI QR Code" className="w-64 h-64" />
                  </div>
                ) : (
                  <div className="w-64 h-64 bg-zinc-100 rounded-xl flex items-center justify-center text-zinc-400">
                    Generating QR...
                  </div>
                )}
                <div className="text-center">
                  <p className="font-mono text-zinc-600 text-sm">{finance.upi_id}</p>
                  <p className="text-xs text-zinc-400 mt-1">Accepting all UPI apps (GPay, PhonePe, Paytm)</p>
                </div>
              </CardContent>
              <CardFooter className="bg-zinc-50/50 border-t pt-6">
                <form onSubmit={handleSubmit} className="w-full space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="txid">Transaction ID / Ref No.</Label>
                    <Input 
                      id="txid"
                      placeholder="Enter 12-digit transaction ID"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      required
                    />
                  </div>
                  <Button className="w-full gap-2" size="lg" disabled={isSubmitting}>
                    {isSubmitting ? "Submitting..." : (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        Confirm Payment
                      </>
                    )}
                  </Button>
                </form>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
