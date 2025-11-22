export interface PaymentInfo {
    cardHolderName: string | null;
    cardNumber: string | null;
    expDateMonth: string | null;
    expDateYear: string | null;
    cardCode: string | null;
}

export interface SavedPaymentInfo extends PaymentInfo {
    id: string;
    isPrimary?: boolean;
}

export interface SavedPaymentInfoOverview {
    id: string;
    isPrimary: boolean;
    cardType: string;
    lastFourDigits: number;
}
