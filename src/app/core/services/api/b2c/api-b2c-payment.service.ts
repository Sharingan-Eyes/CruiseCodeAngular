import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ApiHelperService } from '../api-helper.service';
import {
    BankAccount,
    CreditCardDetails,
    NewCreditCardDetails,
    PaymentDetails,
    UserCreditCardDetails,
} from '../../../models';
import { catchError, Observable } from 'rxjs';
import { ApiRoutes } from 'src/app/core/constants';

@Injectable({
    providedIn: 'root',
})
export class ApiB2CPaymentService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    getAllUserPaymentTransactionLog(): Observable<any> {
        return this.http
            .get<{ success: boolean; data: any; error?: string }>(
                `${ApiRoutes.paymentProcessing}GetAllUserPaymentTransactionLog`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getSettledBatchList(): Observable<any> {
        return this.http
            .get<{ success: boolean; data: any; error?: string }>(
                `${ApiRoutes.paymentProcessing}GetSettledBatchList`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTransactionList(batchId: string): Observable<any> {
        let params = new HttpParams();
        params = params.append('GetTransactionList', batchId);

        return this.http
            .get<{ success: boolean; data: any; error?: string }>(
                `${ApiRoutes.paymentProcessing}GetTransactionList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTransactionDetails(transactionId: string): Observable<any> {
        let params = new HttpParams();
        params = params.append('transactionId', transactionId);

        return this.http
            .get<{ success: boolean; data: any; error?: string }>(
                `${ApiRoutes.paymentProcessing}GetTransactionDetails`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    processPayment(userId: string) {
        let params = new HttpParams();
        params = params.append('userId', userId);
        return this.http
            .post<{ success: boolean; data: PaymentDetails; error?: string }>(
                `${ApiRoutes.paymentProcessing}ProcessPayment`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    refundPayment(userId: string) {
        let params = new HttpParams();
        params = params.append('userId', userId);
        return this.http
            .post<{ success: boolean; data: PaymentDetails; error?: string }>(
                `${ApiRoutes.paymentProcessing}RefundPayment`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    chargeCard(userId: string) {
        let params = new HttpParams();
        params = params.append('userId', userId);
        return this.http
            .post<{ success: boolean; data: PaymentDetails; error?: string }>(
                `${ApiRoutes.paymentProcessing}ChargeCard`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    debitBankAccount(userId: string) {
        let params = new HttpParams();
        params = params.append('userId', userId);
        return this.http
            .post<{ success: boolean; data: BankAccount; error?: string }>(
                `${ApiRoutes.paymentProcessing}DebitBankAccount`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    creditBankAccount(userId: string) {
        let params = new HttpParams();
        params = params.append('userId', userId);
        return this.http
            .post<{ success: boolean; data: BankAccount; error?: string }>(
                `${ApiRoutes.paymentProcessing}CreditBankAccount`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    voidTransaction(userId: string) {
        let params = new HttpParams();
        params = params.append('userId', userId);
        return this.http
            .post<{ success: boolean; data: PaymentDetails; error?: string }>(
                `${ApiRoutes.paymentProcessing}CreditBankAccount`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    validateCreditCard(data: CreditCardDetails) {
        return this.http
            .post<{
                success: boolean;
                data: {
                    success: boolean;
                    data: CreditCardDetails;
                    errors?: string[];
                };
                errors?: string[];
            }>(`${ApiRoutes.paymentProcessing}ValidateCreditCard`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    saveUserCreditCardDetail(data: UserCreditCardDetails) {
        return this.http
            .post<{
                success: boolean;
                data: {
                    success: boolean;
                    data: NewCreditCardDetails;
                    errors?: string[];
                };
                errors?: string[];
            }>(`${ApiRoutes.paymentProcessing}SaveUserCreditCardDetail`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getUserCreditCardList() {
        return this.http
            .get<{
                success: boolean;
                data: UserCreditCardDetails[];
                error?: string;
            }>(`${ApiRoutes.paymentProcessing}GetUserCreditCardList`)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getUserCreditCardDetail(cardId: number) {
        let params = new HttpParams();
        params = params.append('Id', cardId);
        return this.http
            .get<{
                success: boolean;
                data: UserCreditCardDetails;
                error?: string;
            }>(`${ApiRoutes.paymentProcessing}GetUserCreditCardDetail`, {
                params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    deleteUserCreditCardDetail(userId: number) {
        let params = new HttpParams();
        params = params.append('Id', userId);
        return this.http
            .get<{
                success: boolean;
                data: UserCreditCardDetails[];
                error?: string;
            }>(`${ApiRoutes.paymentProcessing}DeleteUserCreditCardDetail`, {
                params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    // Not needed
    // processPayment(userId: string) {
    //     let params = new HttpParams();
    //     params = params.append('userId', userId);
    //     return this.http
    //         .post<{ success: boolean; data: PaymentInfo; error?: string }>(
    //             this.apiUrl,
    //             { params: params }
    //         )
    //         .pipe(catchError(this.apiHelperService.handleError));
    // }
}
