const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://cjxreusfhbxnkrpfjaof.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createTestUser() {
  const { data, error } = await supabase.auth.admin.createUser({
    email: 'admin@finance.com',
    password: 'password123',
    email_confirm: true
  });

  if (error) {
    console.error('Error creating user:', error.message);
  } else {
    console.log('User created successfully:', data.user.id);
  }
}

createTestUser();
