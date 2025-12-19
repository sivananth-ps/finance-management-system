
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setup() {
  const email = 'admin@finance.com';
  const password = 'password123';

  console.log('Creating user...');
  const { data: userData, error: userError } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true
  });

  if (userError && userError.message !== 'User already registered') {
    console.error('Error creating user:', userError);
    return;
  }

  const userId = userData?.user?.id || (await supabase.auth.admin.listUsers()).data.users.find(u => u.email === email)?.id;

  if (!userId) {
    console.error('Could not find user ID');
    return;
  }

  console.log('User ID:', userId);

  // Get finances
  const { data: finances, error: finError } = await supabase.from('finances').select('id');
  if (finError) {
    console.error('Error fetching finances:', finError);
    return;
  }

  console.log('Adding admin records...');
  for (const finance of finances) {
    const { error: adminError } = await supabase.from('admins').upsert({
      user_id: userId,
      finance_id: finance.id,
      name: 'System Admin',
      mobile: '9876543210'
    }, { onConflict: 'user_id,finance_id' });

    if (adminError) {
      console.error(`Error adding admin record for finance ${finance.id}:`, adminError);
    }
  }

  console.log('Setup complete!');
}

setup();
