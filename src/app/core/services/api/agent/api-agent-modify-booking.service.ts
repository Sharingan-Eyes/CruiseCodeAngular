import { Injectable, inject } from '@angular/core';
import {
    ApiBookingChargeWithDiscountResponse,
    ApiRoutes,
    BookingCancellationRefundAmount,
    BookingCartAmount,
    CancellationReason,
    CompleteBookingDetails,
    DeleteBookingItem,
    GetBookingAmountDetail,
    UpdateBookingDetails,
} from '@app/core';
import { Observable, catchError, map } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import { ApiHelperService } from '../api-helper.service';

@Injectable({
    providedIn: 'root',
})
export class ApiAgentModifyBookingService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    getTotalBookingAmount(data: GetBookingAmountDetail) {
        return this.http
            .post<{
                success: boolean;
                data: BookingCartAmount;
                error?: string;
            }>(`${ApiRoutes.tourInventory}GetTotalBookingAmount`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingChargeAmount(data: CompleteBookingDetails) {
        return this.http
            .post<{
                success: boolean;
                data: {
                    success: boolean;
                    data: BookingCartAmount[];
                    errors?: string[];
                };
                errors?: string[];
            }>(`${ApiRoutes.agent}GetBookingChargeAmount`, data)
            .pipe(
                map((res) => res.data),
                catchError(this.apiHelperService.handleError)
            );
    }

    manageBooking(data: UpdateBookingDetails) {
        return this.http
            .post<{
                success: boolean;
                data: {
                    success: boolean;
                    data: UpdateBookingDetails;
                    error?: string[];
                };
                error?: string;
            }>(`${ApiRoutes.agent}ManageBooking`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    manageBookingWithRefund(data: UpdateBookingDetails) {
        return this.http
            .post<{
                success: boolean;
                data: {
                    success: boolean;
                    data: UpdateBookingDetails;
                    error?: string[];
                };
                error?: string;
            }>(`${ApiRoutes.agent}ManageBookingWithRefund`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    resendEmail(bookingID: string, isInhouseAgent: boolean): Observable<any> {
        let params = new HttpParams();
        params = params.append('reservationBookingId', bookingID);
        params = params.append('isInhouseAgent', isInhouseAgent);

        return this.http
            .get(`${ApiRoutes.email}BookingConfirm_SendEmail`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    updateBooking(data: CompleteBookingDetails) {
        return this.http
            .post<{
                success: boolean;
                data: CompleteBookingDetails;
                errors?: string[];
            }>(`${ApiRoutes.agent}ManageBooking`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getCancellationReasonList() {
        return this.http
            .get<{
                success: boolean;
                data: CancellationReason[];
                error?: string;
            }>(`${ApiRoutes.tourInventory}GetCancellationReasonList`)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingCancellationRefundAmount(
        reservationBookingId: string,
        applyRefundPolicy: boolean,
        cancellationReasonID: number
    ) {
        let params = new HttpParams();
        params = params.append('reservationBookingId', reservationBookingId);
        params = params.append('applyRefundPolicy', applyRefundPolicy);
        params = params.append('cancellationReasonID', cancellationReasonID);
        return this.http
            .get<{
                success: boolean;
                data: BookingCancellationRefundAmount[];
                error?: string;
            }>(`${ApiRoutes.agent}GetBookingCancellationRefundAmount`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingTransactionStatus(reservationBookingId: string) {
        let params = new HttpParams();
        params = params.append('reservationBookingId', reservationBookingId);
        return this.http
            .get<{
                success: boolean;
                data: string;
                error?: string;
            }>(`${ApiRoutes.agent}GetBookingTransactionStatus`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    deleteBooking(data: DeleteBookingItem) {
        return this.http
            .post<{
                success: boolean;
                data: string;
                error?: string;
            }>(`${ApiRoutes.agent}DeleteBooking`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
