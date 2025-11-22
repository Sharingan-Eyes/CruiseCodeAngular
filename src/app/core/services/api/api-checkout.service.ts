import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, catchError, map, switchMap } from 'rxjs';
import { Booking } from '../../models';
import {
    ApiDiscountDetailsResponse,
    ApiBookingChargeWithDiscountRequest,
    CompleteBookingDetails,
    ApiBookingChargeWithDiscountResponse,
} from '../../models/api';
import { ApiHelperService } from './api-helper.service';
import { ApiRoutes } from '../../constants';
import { AuthService } from '../auth.service';

@Injectable({
    providedIn: 'root',
})
export class ApiCheckoutService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);
    private authService = inject(AuthService);
    addTourBooking(data: any) {
        return this.http
            .post<{ success: boolean; data: Booking[]; error?: string }>(
                `${ApiRoutes.tourInventory}Booking`,
                data
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    saveBooking(data: CompleteBookingDetails) {
        return this.http
            .post<{
                success: boolean;
                data: CompleteBookingDetails;
                error?: string;
            }>(`${ApiRoutes.tourInventory}ManageBooking`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingChargeAmount(data: CompleteBookingDetails): Observable<{
        success: boolean;
        data: ApiBookingChargeWithDiscountResponse[];
        errors?: string[];
    }> {
        // we might be better off setting a set of separate agent APIs for this
        // if we end up having more than 1 API that has this issue
        if (this.authService.getAccount()) {
            return this.authService.getToken().pipe(
                switchMap((token) => {
                    return this.http
                        .post<{
                            success: boolean;
                            data: {
                                success: boolean;
                                data: ApiBookingChargeWithDiscountResponse[];
                                errors?: string[];
                            };
                            errors?: string[];
                        }>(
                            `${ApiRoutes.tourInventory}GetBookingChargeAmount`,
                            data,
                            token
                                ? {
                                      headers: {
                                          Authorization: `Bearer ${token}`,
                                      },
                                  }
                                : {}
                        )
                        .pipe(
                            map((res) => res.data),
                            catchError(this.apiHelperService.handleError)
                        );
                })
            );
        } else {
            return this.http
                .post<{
                    success: boolean;
                    data: {
                        success: boolean;
                        data: ApiBookingChargeWithDiscountResponse[];
                        errors?: string[];
                    };
                    errors?: string[];
                }>(`${ApiRoutes.tourInventory}GetBookingChargeAmount`, data)
                .pipe(
                    map((res) => res.data),
                    catchError(this.apiHelperService.handleError)
                );
        }
    }

    getBookingChargeWithDiscountAmount(
        data: ApiBookingChargeWithDiscountRequest
    ) {
        return this.http
            .post<{
                success: boolean;
                data: { success: boolean; data: number; error?: string[] };
                error?: string;
            }>(`${ApiRoutes.tourInventory}GetBookingChargeAmount`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    validateDiscount(discountCode: string, tourId: number, companyId: string) {
        let params = new HttpParams();
        params = params.append('discountCode', discountCode);
        params = params.append('tourId', tourId);
        params = params.append('companyId', companyId);
        return this.http
            .get<{
                success: boolean;
                data: ApiDiscountDetailsResponse;
                error?: string;
            }>(`${ApiRoutes.tourInventory}ValidateDiscount`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
