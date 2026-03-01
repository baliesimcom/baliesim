/**
 * Check recent orders in Supabase
 * Run: npx tsx scripts/check-orders.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function checkOrders() {
  console.log('📋 Recent Orders in Supabase:\n');

  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);

  if (error) {
    console.error('Error:', error);
    return;
  }

  data?.forEach((order, index) => {
    console.log(`${index + 1}. ${order.order_id}`);
    console.log(`   Name: ${order.name}`);
    console.log(`   Email: ${order.email}`);
    console.log(`   Package: ${order.package_name}`);
    console.log(`   Status: ${order.status}`);
    console.log(`   Total: Rp ${order.total_paid?.toLocaleString()}`);
    console.log('');
  });
}

checkOrders();
