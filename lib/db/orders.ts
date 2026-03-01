import { createClient, createServiceClient } from '@/lib/supabase/server'

export interface OrderData {
    order_id: string;
    date: string;
    name: string;
    email: string;
    nationality: string;
    whatsapp: string;
    arrival_date: string;
    flight_number: string;
    package_name: string;
    original_price: number;
    discount: number;
    total_paid: number;
    payment_status: string;
    midtrans_id: string;
    passport_url: string;
    imei: string;
    qr_code_url?: string;
    status: string;
}

export async function getAllOrders(): Promise<OrderData[]> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('date', { ascending: false, nullsFirst: false })

    if (error) {
        console.error('Error fetching orders:', error)
        return []
    }
    return data || []
}

export async function appendOrder(order: Omit<OrderData, 'id'>) {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('orders')
        .insert([{
            order_id: order.order_id,
            date: order.date,
            name: order.name,
            email: order.email,
            nationality: order.nationality,
            whatsapp: order.whatsapp,
            arrival_date: order.arrival_date,
            flight_number: order.flight_number,
            package_name: order.package_name,
            original_price: order.original_price,
            discount: order.discount,
            total_paid: order.total_paid,
            payment_status: order.payment_status,
            midtrans_id: order.midtrans_id,
            passport_url: order.passport_url,
            imei: order.imei,
            qr_code_url: order.qr_code_url,
            status: 'KYC Submitted'
        }])
        .select()

    if (error) {
        console.error('Error creating order:', error)
        throw error
    }
    return data?.[0]
}

export async function updateOrderStatus(orderId: string, newStatus: string) {
    const supabase = await createServiceClient()
    const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('order_id', orderId)

    if (error) {
        console.error('Error updating order status:', error)
        throw error
    }
}

export async function getOrderById(orderId: string): Promise<OrderData | null> {
    const supabase = await createServiceClient()
    const { data, error } = await supabase
        .from('orders')
        .select('*')
        .eq('order_id', orderId)
        .single()

    if (error) {
        console.error('Error fetching order:', error)
        return null
    }
    return data
}
