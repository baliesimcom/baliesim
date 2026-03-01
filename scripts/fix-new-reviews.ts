/**
 * Fix new reviews - Set proper dates and approve 4-5 star reviews
 * Run: npx tsx scripts/fix-new-reviews.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function fixNewReviews() {
  console.log('🔧 Fixing new reviews...\n');

  // Get reviews without proper date (date is null)
  const { data: reviewsWithoutDate, error: error1 } = await supabase
    .from('reviews')
    .select('*')
    .is('date', null)
    .order('created_at', { ascending: false })
    .limit(5);

  if (error1) {
    console.error('Error:', error1);
    return;
  }

  let fixed = 0;
  for (const review of reviewsWithoutDate || []) {
    const today = new Date().toISOString().split('T')[0];
    const shouldApprove = review.rating >= 4;

    const { error: updateError } = await supabase
      .from('reviews')
      .update({
        date: today,
        approved: shouldApprove
      })
      .eq('id', review.id);

    if (!updateError) {
      fixed++;
      const status = shouldApprove ? '✅ Approved' : '⏳ Pending';
      console.log(`${status} "${review.name}" - ${review.rating} stars - Date: ${today}`);
    } else {
      console.error(`✗ Failed to update "${review.name}":`, updateError);
    }
  }

  console.log(`\n✅ Fixed ${fixed} review(s)!`);
}

fixNewReviews();
