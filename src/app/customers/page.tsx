"use client";

import { useEffect, useState } from "react";
import { useFinance } from "@/providers/finance-provider";
import { supabase } from "@/lib/supabase/client";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Plus, Search, MoreHorizontal, UserPlus, Pencil, Trash2, IndianRupee, QrCode } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import Link from "next/link";

type Customer = {
  id: string;
  name: string;
  ml_number: string;
  loan_amount: number;
  monthly_due: number;
  total_due_months: number;
  due_date: number;
  paid_months: number;
  pending_months: number;
  total_paid: number;
  total_pending: number;
};

export default function CustomersPage() {
  const { selectedFinance } = useFinance();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    ml_number: "",
    loan_amount: "",
    monthly_due: "",
    total_due_months: "",
    due_date: "1",
  });

  useEffect(() => {
    if (selectedFinance) {
      fetchCustomers();
    }
  }, [selectedFinance]);

  async function fetchCustomers() {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from("customers")
        .select("*")
        .eq("finance_id", selectedFinance?.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setCustomers(data || []);
    } catch (error) {
      toast.error("Failed to load customers");
    } finally {
      setIsLoading(false);
    }
  }

  const handleAddCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFinance) return;

    try {
      const payload = {
        finance_id: selectedFinance.id,
        name: formData.name,
        ml_number: formData.ml_number,
        loan_amount: parseFloat(formData.loan_amount),
        monthly_due: parseFloat(formData.monthly_due),
        total_due_months: parseInt(formData.total_due_months),
        due_date: parseInt(formData.due_date),
        total_pending: parseFloat(formData.monthly_due) * parseInt(formData.total_due_months),
        pending_months: parseInt(formData.total_due_months),
      };

      const { error } = await supabase.from("customers").insert(payload);
      if (error) throw error;

      toast.success("Customer added successfully");
      setIsAddDialogOpen(false);
      resetForm();
      fetchCustomers();
    } catch (error: any) {
      toast.error(error.message || "Failed to add customer");
    }
  };

  const handleUpdateCustomer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCustomer) return;

    try {
      const { error } = await supabase
        .from("customers")
        .update({
          name: formData.name,
          ml_number: formData.ml_number,
          loan_amount: parseFloat(formData.loan_amount),
          monthly_due: parseFloat(formData.monthly_due),
          total_due_months: parseInt(formData.total_due_months),
          due_date: parseInt(formData.due_date),
        })
        .eq("id", editingCustomer.id);

      if (error) throw error;

      toast.success("Customer updated successfully");
      setEditingCustomer(null);
      resetForm();
      fetchCustomers();
    } catch (error: any) {
      toast.error(error.message || "Failed to update customer");
    }
  };

  const handleDeleteCustomer = async (id: string) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
      const { error } = await supabase.from("customers").delete().eq("id", id);
      if (error) throw error;
      toast.success("Customer deleted");
      fetchCustomers();
    } catch (error) {
      toast.error("Failed to delete customer");
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      ml_number: "",
      loan_amount: "",
      monthly_due: "",
      total_due_months: "",
      due_date: "1",
    });
  };

  const openEditDialog = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      ml_number: customer.ml_number,
      loan_amount: customer.loan_amount.toString(),
      monthly_due: customer.monthly_due.toString(),
      total_due_months: customer.total_due_months.toString(),
      due_date: customer.due_date.toString(),
    });
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.ml_number.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-zinc-50">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-2xl font-bold text-zinc-900">Customer Management</h1>
              <p className="text-zinc-500">Manage loan accounts for {selectedFinance?.name}</p>
            </div>
            
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <UserPlus className="w-4 h-4" />
                  Add Customer
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleAddCustomer}>
                  <DialogHeader>
                    <DialogTitle>Add New Customer</DialogTitle>
                    <DialogDescription>
                      Enter the loan details for the new customer.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="ml_number">ML Number (Unique)</Label>
                      <Input
                        id="ml_number"
                        value={formData.ml_number}
                        onChange={(e) => setFormData({ ...formData, ml_number: e.target.value })}
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="loan_amount">Loan Amount (₹)</Label>
                        <Input
                          id="loan_amount"
                          type="number"
                          value={formData.loan_amount}
                          onChange={(e) => setFormData({ ...formData, loan_amount: e.target.value })}
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="monthly_due">Monthly Due (₹)</Label>
                        <Input
                          id="monthly_due"
                          type="number"
                          value={formData.monthly_due}
                          onChange={(e) => setFormData({ ...formData, monthly_due: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="grid gap-2">
                        <Label htmlFor="total_due_months">Total Months</Label>
                        <Input
                          id="total_due_months"
                          type="number"
                          value={formData.total_due_months}
                          onChange={(e) => setFormData({ ...formData, total_due_months: e.target.value })}
                          required
                        />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="due_date">Due Date (1-31)</Label>
                        <Input
                          id="due_date"
                          type="number"
                          min="1"
                          max="31"
                          value={formData.due_date}
                          onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                          required
                        />
                      </div>
                    </div>
                  </div>
                  <DialogFooter>
                    <Button type="submit">Save Customer</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>

          <div className="flex items-center gap-2 max-w-sm">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input
                placeholder="Search name or ML number..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="bg-white rounded-lg border shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>ML Number</TableHead>
                  <TableHead>Loan Amount</TableHead>
                  <TableHead>Monthly Due</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-zinc-500">
                      Loading customers...
                    </TableCell>
                  </TableRow>
                ) : filteredCustomers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-zinc-500">
                      No customers found.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCustomers.map((customer) => (
                    <TableRow key={customer.id}>
                      <TableCell>
                        <div className="font-medium text-zinc-900">{customer.name}</div>
                        <div className="text-xs text-zinc-500">Due on {customer.due_date}th</div>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{customer.ml_number}</TableCell>
                      <TableCell>₹{Number(customer.loan_amount).toLocaleString()}</TableCell>
                      <TableCell>₹{Number(customer.monthly_due).toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          <div className="text-xs text-zinc-500">
                            {customer.paid_months} / {customer.total_due_months} months
                          </div>
                          <div className="w-24 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-primary transition-all" 
                              style={{ width: `${(customer.paid_months / customer.total_due_months) * 100}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {customer.pending_months > 0 ? (
                          <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                            {customer.pending_months} Pending
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
                            Closed
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" size="sm" asChild>
                            <Link href={`/payment/${customer.id}`}>
                              <QrCode className="w-4 h-4 mr-2" />
                              Pay
                            </Link>
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuLabel>Actions</DropdownMenuLabel>
                              <DropdownMenuItem onClick={() => openEditDialog(customer)}>
                                <Pencil className="w-4 h-4 mr-2" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                className="text-red-600"
                                onClick={() => handleDeleteCustomer(customer.id)}
                              >
                                <Trash2 className="w-4 h-4 mr-2" /> Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </div>
      </main>

      {/* Edit Dialog */}
      <Dialog open={!!editingCustomer} onOpenChange={(open) => !open && setEditingCustomer(null)}>
        <DialogContent className="sm:max-w-[425px]">
          <form onSubmit={handleUpdateCustomer}>
            <DialogHeader>
              <DialogTitle>Edit Customer</DialogTitle>
              <DialogDescription>
                Update the loan details for {editingCustomer?.name}.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-name">Full Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-ml_number">ML Number</Label>
                <Input
                  id="edit-ml_number"
                  value={formData.ml_number}
                  onChange={(e) => setFormData({ ...formData, ml_number: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-loan_amount">Loan Amount (₹)</Label>
                  <Input
                    id="edit-loan_amount"
                    type="number"
                    value={formData.loan_amount}
                    onChange={(e) => setFormData({ ...formData, loan_amount: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-monthly_due">Monthly Due (₹)</Label>
                  <Input
                    id="edit-monthly_due"
                    type="number"
                    value={formData.monthly_due}
                    onChange={(e) => setFormData({ ...formData, monthly_due: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="edit-total_due_months">Total Months</Label>
                  <Input
                    id="edit-total_due_months"
                    type="number"
                    value={formData.total_due_months}
                    onChange={(e) => setFormData({ ...formData, total_due_months: e.target.value })}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="edit-due_date">Due Date (1-31)</Label>
                  <Input
                    id="edit-due_date"
                    type="number"
                    min="1"
                    max="31"
                    value={formData.due_date}
                    onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit">Update Customer</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
