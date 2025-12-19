export interface Finance {
  id: string;
  name: string;
  created_at: string;
}

export interface Admin {
  id: string;
  user_id: string;
  name: string;
  mobile: string;
  upi_id: string;
  finance_id: string;
  created_at: string;
}

export interface Customer {
  id: string;
  finance_id: string;
  name: string;
  ml_number: string;
  loan_amount: number;
  monthly_due: number;
  total_due_months: number;
  due_date: number; // Day of month (1-31)
  paid_months: number;
  pending_months: number;
  total_paid: number;
  total_pending: number;
  created_at: string;
}

export interface Transaction {
  id: string;
  customer_id: string;
  finance_id: string;
  transaction_id: string;
  amount: number;
  overdue_amount: number;
  late_days: number;
  method: 'QR' | 'UPI';
  status: 'pending' | 'approved';
  payment_date: string;
  created_at: string;
}
