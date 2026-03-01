interface SnapResult {
    order_id: string;
    transaction_id: string;
    gross_amount: string;
    payment_type: string;
    transaction_time: string;
    transaction_status: string;
    fraud_status?: string;
    status_code: string;
    status_message: string;
}

interface SnapCallbacks {
    onSuccess?: (result: SnapResult) => void;
    onPending?: (result: SnapResult) => void;
    onError?: (result: SnapResult) => void;
    onClose?: () => void;
}

interface Snap {
    pay: (token: string, callbacks?: SnapCallbacks) => void;
    hide: () => void;
}

interface Window {
    snap: Snap;
}
