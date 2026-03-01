import { createServiceClient } from '@/lib/supabase/server'

export interface ReviewData {
    id?: string;
    order_id?: string;
    name: string;
    nationality: string;
    rating: number;
    text: string;
    date: string;
    approved: boolean;
}

export async function getAllReviews(): Promise<ReviewData[]> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .eq('approved', true)
        .order('date', { ascending: false, nullsFirst: false })

    if (error) {
        console.error('Error fetching reviews:', error)
        return []
    }
    return data || []
}

export async function getAllReviewsAdmin(): Promise<ReviewData[]> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('reviews')
        .select('*')
        .order('date', { ascending: false, nullsFirst: false })

    if (error) {
        console.error('Error fetching reviews:', error)
        return []
    }
    return data || []
}

export async function addReview(review: Omit<ReviewData, 'id' | 'order_id'>): Promise<ReviewData> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('reviews')
        .insert([{
            name: review.name,
            nationality: review.nationality,
            rating: review.rating,
            text: review.text,
            date: review.date,
            approved: review.approved ?? false // Use provided approved value or default to false
        }])
        .select()
        .single()

    if (error) {
        console.error('Error adding review:', error)
        throw error
    }
    return data
}

export async function approveReview(reviewId: string, approved: boolean): Promise<void> {
    const supabase = await createServiceClient()
    const { error } = await supabase
        .from('reviews')
        .update({ approved })
        .eq('id', reviewId)

    if (error) {
        console.error('Error approving review:', error)
        throw error
    }
}

export async function deleteReview(reviewId: string): Promise<void> {
    const supabase = await createServiceClient()
    const { error } = await supabase
        .from('reviews')
        .delete()
        .eq('id', reviewId)

    if (error) {
        console.error('Error deleting review:', error)
        throw error
    }
}
