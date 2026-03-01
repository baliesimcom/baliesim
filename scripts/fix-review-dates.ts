/**
 * Fix review dates - Set proper dates for reviews
 * Run: npx tsx scripts/fix-review-dates.ts
 */

import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

// Sample dates for each review type
const sampleDates = [
  '2026-01-15',
  '2026-01-28',
  '2026-02-05',
  '2026-02-12',
  '2026-02-18',
  '2026-02-22',
  '2026-02-25',
  '2026-02-27',
];

async function fixReviewDates() {
  console.log('🔧 Fixing review dates...\n');

  const { data, error } = await supabase
    .from('reviews')
    .select('id, name')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error:', error);
    return;
  }

  let updated = 0;
  for (const review of data || []) {
    const index = data.indexOf(review);
    const newDate = sampleDates[index % sampleDates.length];

    const { error: updateError } = await supabase
      .from('reviews')
      .update({ date: newDate })
      .eq('id', review.id);

    if (!updateError) {
      updated++;
      console.log(`✓ Updated "${review.name}" → ${newDate}`);
    } else {
      console.error(`✗ Failed to update "${review.name}":`, updateError);
    }
  }

  console.log(`\n✅ Fixed ${updated} review(s)!`);
}

fixReviewDates();
