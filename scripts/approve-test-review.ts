/**
 * Approve the test review
 * Run: npx tsx scripts/approve-test-review.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function approveReview() {
  console.log('Approving test review...\n');

  const { data, error } = await supabase
    .from('reviews')
    .update({ approved: true })
    .eq('name', 'Test User')
    .select();

  if (error) {
    console.error('Error:', error);
    } else {
    console.log('✅ Test review approved!');
    console.log(`   Updated: ${data?.[0]?.approved}`);
  }
}

approveReview();
