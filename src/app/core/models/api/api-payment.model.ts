export interface PaymentDetails {
    transactionId: string;
    cardNumber: string;
    expDate: string;
    cardCode: string;
    nameOnAccount: string;
    amount: number;
}

export interface BankAccount {
    transactionId: string;
    routingNumber: string;
    accountNumber: string;
    nameOnAccount: string;
    bankName: string;
    amount: number;
}

export interface CreditCardDetails {
    cardNumber: string;
    cardCode: string;
    nameOnAccount: string;
    amount: number;
    firstName: string;
    lastName: string;
    year: number;
    month: number;
    expirationDate: string; // "2023-07-31T19:52:15.637Z"
}

export interface NewCreditCardDetails {
    id: number;
    cardAlliasName: string;
    cardHolderName: string;
    cardNumber: string;
    cardCode: string;
    cardType: string;
    year: number;
    month: number;
}

export interface UserCreditCardDetails {
    id: number;
    cardAlliasName: string;
    cardHolderName: string;
    cardNumber: string;
    cardCode: string;
    cardType: string;
    year: number;
    month: number;
    expirationDate: string;
}
