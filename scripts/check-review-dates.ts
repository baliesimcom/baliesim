/**
 * Check review dates in Supabase
 * Run: npx tsx scripts/check-review-dates.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function checkReviewDates() {
  console.log('📋 Review Dates in Supabase:\n');

  const { data, error } = await supabase
    .from('reviews')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(10);

  if (error) {
    console.error('Error:', error);
    return;
  }

  data?.forEach((review, index) => {
    console.log(`${index + 1}. ${review.name}`);
    console.log(`   Date: ${review.date}`);
    console.log(`   Created At: ${review.created_at}`);
    console.log('');
  });
}

checkReviewDates();
