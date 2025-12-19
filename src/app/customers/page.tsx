"use client";

import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { useFinance } from "@/hooks/use-finance";
import { supabase } from "@/lib/supabase/client";
import { Customer } from "@/types";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, Eye, Edit, Trash2, IndianRupee } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function CustomersPage() {
  const { selectedFinance } = useFinance();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: "",
    ml_number: "",
    loan_amount: "",
    monthly_due: "",
    total_due_months: "",
    due_date: "1"
  });

  const fetchCustomers = async () => {
    if (!selectedFinance) return;
    setLoading(true);
    
    let query = supabase
      .from("customers")
      .select("*")
      .eq("finance_id", selectedFinance.id)
      .order("created_at", { ascending: false });

    if (search) {
      query = query.or(`name.ilike.%${search}%,ml_number.ilike.%${search}%`);
    }

    const { data, error } = await query;

    if (error) {
      toast.error("Failed to load customers");
    } else {
      setCustomers(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCustomers();
  }, [selectedFinance, search]);

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFinance) return;

    const { error } = await supabase.from("customers").insert([
      {
        ...formData,
        finance_id: selectedFinance.id,
        loan_amount: Number(formData.loan_amount),
        monthly_due: Number(formData.monthly_due),
        total_due_months: Number(formData.total_due_months),
        due_date: Number(formData.due_date),
        total_pending: Number(formData.monthly_due) * Number(formData.total_due_months)
      }
    ]);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Customer added successfully");
      setIsAddModalOpen(false);
      setFormData({
        name: "",
        ml_number: "",
        loan_amount: "",
        monthly_due: "",
        total_due_months: "",
        due_date: "1"
      });
      fetchCustomers();
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Customers</h1>
            <p className="text-zinc-500">Manage all customers for {selectedFinance?.name}</p>
          </div>
          
          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Add Customer
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Add New Customer</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAddCustomer} className="space-y-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input 
                      id="name" 
                      placeholder="John Doe" 
                      required 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ml_number">ML Number</Label>
                    <Input 
                      id="ml_number" 
                      placeholder="ML-101" 
                      required 
                      value={formData.ml_number}
                      onChange={(e) => setFormData({...formData, ml_number: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="loan_amount">Loan Amount</Label>
                    <Input 
                      id="loan_amount" 
                      type="number" 
                      placeholder="50000" 
                      required 
                      value={formData.loan_amount}
                      onChange={(e) => setFormData({...formData, loan_amount: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="monthly_due">Monthly Due</Label>
                    <Input 
                      id="monthly_due" 
                      type="number" 
                      placeholder="5000" 
                      required 
                      value={formData.monthly_due}
                      onChange={(e) => setFormData({...formData, monthly_due: e.target.value})}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="total_due_months">Total Months</Label>
                    <Input 
                      id="total_due_months" 
                      type="number" 
                      placeholder="12" 
                      required 
                      value={formData.total_due_months}
                      onChange={(e) => setFormData({...formData, total_due_months: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="due_date">Due Date (Day)</Label>
                    <Input 
                      id="due_date" 
                      type="number" 
                      min="1" 
                      max="31" 
                      placeholder="5" 
                      required 
                      value={formData.due_date}
                      onChange={(e) => setFormData({...formData, due_date: e.target.value})}
                    />
                  </div>
                </div>
                <DialogFooter className="pt-4">
                  <Button type="submit" className="w-full">Create Customer Account</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2 max-w-sm">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input 
              placeholder="Search by ML number or name..." 
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="rounded-xl border bg-white shadow-sm dark:bg-zinc-900 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-zinc-50 dark:bg-zinc-800/50">
                <TableHead className="w-[100px]">ML No.</TableHead>
                <TableHead>Customer Name</TableHead>
                <TableHead>Loan Amount</TableHead>
                <TableHead>Monthly Due</TableHead>
                <TableHead>Paid/Total</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-zinc-500">
                    Loading customers...
                  </TableCell>
                </TableRow>
              ) : customers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-zinc-500">
                    No customers found
                  </TableCell>
                </TableRow>
              ) : (
                customers.map((customer) => (
                  <TableRow key={customer.id} className="hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors">
                    <TableCell className="font-mono font-medium">{customer.ml_number}</TableCell>
                    <TableCell className="font-medium">{customer.name}</TableCell>
                    <TableCell>₹{Number(customer.loan_amount).toLocaleString()}</TableCell>
                    <TableCell>₹{Number(customer.monthly_due).toLocaleString()}</TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <span className="text-xs text-zinc-500">{customer.paid_months} / {customer.total_due_months} Months</span>
                        <div className="w-24 h-1.5 bg-zinc-100 rounded-full overflow-hidden dark:bg-zinc-800">
                          <div 
                            className="h-full bg-primary" 
                            style={{ width: `${(customer.paid_months / customer.total_due_months) * 100}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {customer.pending_months > 0 ? (
                        <Badge variant="destructive" className="font-normal">
                          {customer.pending_months} Pending
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400">
                          Up to date
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          title="Payment Page"
                          onClick={() => window.location.href=`/payment/${customer.id}`}
                        >
                          <IndianRupee className="h-4 w-4 text-primary" />
                        </Button>
                        <Button variant="ghost" size="icon" title="View Details">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" title="Edit">
                          <Edit className="h-4 w-4" />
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
