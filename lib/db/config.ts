import { createServiceClient } from '@/lib/supabase/server'

export interface BannerConfig {
    active: boolean;
    code: string;
    label: string;
    description: string;
    discountPercent: number;
    endDate: string;
}

export async function getBannerConfig(): Promise<BannerConfig | null> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('site_config')
        .select('value')
        .eq('key', 'banner')
        .single()

    if (error || !data) {
        console.error('Error fetching banner config:', error)
        return null
    }

    return data.value as BannerConfig
}

export async function updateBannerConfig(config: BannerConfig): Promise<BannerConfig> {
    const supabase = await createServiceClient()

    const { data, error } = await supabase
        .from('site_config')
        .upsert([{
            key: 'banner',
            value: config
        }])
        .select('value')
        .single()

    if (error || !data) {
        console.error('Error updating banner config:', error)
        throw error
    }

    return data.value as BannerConfig
}
