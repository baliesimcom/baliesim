import { createServiceClient } from '@/lib/supabase/server'

export interface PromoCode {
    id?: string;
    code: string;
    discount: number;
    expires_at: string | null;
    active: boolean;
    max_uses: number | null;
    use_count: number;
    description: string;
}

export async function getAllPromos(): Promise<PromoCode[]> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .order('created_at', { ascending: false })

    if (error) {
        console.error('Error fetching promos:', error)
        return []
    }
    return data || []
}

export async function addPromo(promo: Omit<PromoCode, 'id'>): Promise<PromoCode> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('promo_codes')
        .insert([{
            code: promo.code,
            discount: promo.discount,
            expires_at: promo.expires_at,
            active: promo.active,
            max_uses: promo.max_uses,
            use_count: 0,
            description: promo.description
        }])
        .select()
        .single()

    if (error) {
        console.error('Error adding promo:', error)
        throw error
    }
    return data
}

export async function updatePromo(code: string, updates: Partial<PromoCode>): Promise<void> {
    const supabase = await createServiceClient()
    const { error } = await supabase
        .from('promo_codes')
        .update(updates)
        .eq('code', code)

    if (error) {
        console.error('Error updating promo:', error)
        throw error
    }
}

export async function deletePromo(code: string): Promise<void> {
    const supabase = await createServiceClient()
    const { error } = await supabase
        .from('promo_codes')
        .delete()
        .eq('code', code)

    if (error) {
        console.error('Error deleting promo:', error)
        throw error
    }
}

export async function validatePromoCode(code: string): Promise<{ success: boolean; message: string; discount?: number }> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('promo_codes')
        .select('*')
        .eq('code', code)
        .single()

    if (error || !data) {
        return { success: false, message: 'Invalid promo code' }
    }

    if (!data.active) {
        return { success: false, message: 'Promo code is not active' }
    }

    if (data.expires_at && new Date(data.expires_at) < new Date()) {
        return { success: false, message: 'Promo code has expired' }
    }

    if (data.max_uses !== null && data.use_count >= data.max_uses) {
        return { success: false, message: `Promo code has reached maximum uses (${data.max_uses}x)` }
    }

    return { success: true, message: `Discount ${data.discount}% applied!`, discount: data.discount }
}

export function calculateDiscount(originalPrice: number, promoCodeStr: string | null, promoData?: PromoCode): number {
    if (!promoCodeStr) return originalPrice

    const discountPercent = promoData?.discount || 0
    if (discountPercent === 0) return originalPrice

    return Math.round(originalPrice * (1 - discountPercent / 100))
}

export async function incrementPromoUse(code: string): Promise<void> {
    const supabase = await createServiceClient()
    const { error } = await supabase.rpc('increment_promo_use', { p_code: code })

    if (error) {
        console.error('Error incrementing promo use:', error)
    }
}
