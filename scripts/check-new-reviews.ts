/**
 * Check new reviews and their approval status
 * Run: npx tsx scripts/check-new-reviews.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function checkNewReviews() {
  console.log('🔍 Checking new reviews...\n');

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(3);

  if (error) {
    console.error('Error:', error);
    return;
  }

  data?.forEach((review, index) => {
    console.log(`${index + 1}. ${review.name}`);
    console.log(`   Rating: ${review.rating} stars`);
    console.log(`   Approved: ${review.approved ? 'Yes' : 'No'}`);
    console.log(`   Created At: ${review.created_at}`);
    console.log('');
  });
}

checkNewReviews();
