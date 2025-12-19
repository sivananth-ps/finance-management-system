-- Create finances table
CREATE TABLE IF NOT EXISTS finances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  admin_name TEXT NOT NULL,
  admin_mobile TEXT NOT NULL,
  upi_id TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert finances (New Names)
INSERT INTO finances (name, admin_name, admin_mobile, upi_id) VALUES 
  ('krishna Finance', 'senthilkumar', '8438303723', 'ravi@upi'),
  ('sivan Finance', 'senthilKumar', '8248398669', 'kumar@upi'),
  ('ponniyamman Finance', 'senthilkumar', '6382994383', 'star@upi')
ON CONFLICT (name) DO NOTHING;

-- Create admins table
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  mobile TEXT NOT NULL,
  finance_id UUID REFERENCES finances(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create customers table
CREATE TABLE IF NOT EXISTS customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  finance_id UUID REFERENCES finances(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  ml_number TEXT NOT NULL,
  loan_amount DECIMAL(12,2) NOT NULL,
  monthly_due DECIMAL(12,2) NOT NULL,
  total_due_months INTEGER NOT NULL,
  due_date INTEGER NOT NULL CHECK (due_date BETWEEN 1 AND 31),
  paid_months INTEGER DEFAULT 0,
  pending_months INTEGER DEFAULT 0,
  total_paid DECIMAL(12,2) DEFAULT 0,
  total_pending DECIMAL(12,2) DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(finance_id, ml_number)
);

-- Create transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
  finance_id UUID REFERENCES finances(id) ON DELETE CASCADE,
  transaction_id TEXT NOT NULL UNIQUE,
  amount DECIMAL(12,2) NOT NULL,
  overdue_amount DECIMAL(12,2) DEFAULT 0,
  late_days INTEGER DEFAULT 0,
  method TEXT NOT NULL CHECK (method IN ('QR', 'UPI')),
  status TEXT NOT NULL CHECK (status IN ('pending', 'approved')) DEFAULT 'pending',
  payment_date TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable indexes
CREATE INDEX IF NOT EXISTS idx_customers_finance_ml ON customers(finance_id, ml_number);
CREATE INDEX IF NOT EXISTS idx_transactions_finance ON transactions(finance_id);
CREATE INDEX IF NOT EXISTS idx_transactions_status ON transactions(status);
