
const { createClient } = require('@supabase/supabase-js');
const dotenv = require('dotenv');
dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function setup() {
  const email = 'admin@finance.com';
  const password = 'password123';

  console.log('Fetching user...');
  const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error('Error listing users:', listError);
    return;
  }

  let user = listData.users.find(u => u.email === email);
  let userId;

  if (!user) {
    console.log('User not found. Creating user...');
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    });
    if (userError) {
      console.error('Error creating user:', userError);
      return;
    }
    userId = userData.user.id;
  } else {
    userId = user.id;
    console.log('User found:', userId);
  }

  // Get finances
  const { data: finances, error: finError } = await supabase.from('finances').select('id');
  if (finError) {
    console.error('Error fetching finances:', finError);
    return;
  }

  console.log('Adding admin records for:', userId);
  for (const finance of finances) {
    const { error: adminError } = await supabase.from('admins').upsert({
      user_id: userId,
      finance_id: finance.id,
      name: 'System Admin',
      mobile: '9876543210'
    }, { onConflict: 'user_id,finance_id' });

    if (adminError) {
      console.error(`Error adding admin record for finance ${finance.id}:`, adminError);
    } else {
      console.log(`Successfully added/updated admin record for finance ${finance.id}`);
    }
  }

  console.log('Setup complete!');
}

setup();
