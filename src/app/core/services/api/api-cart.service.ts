import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError } from 'rxjs';
import { Cart, NewCart } from '../../models';
import { AuthService } from '../auth.service';
import { ApiAddToCartRequest } from '../../models/api';
import { ApiHelperService } from './api-helper.service';
import { ApiRoutes } from '../../constants';

@Injectable({
    providedIn: 'root',
})
export class ApiCartService {
    authService = inject(AuthService);
    httpClient = inject(HttpClient);
    apiHelperService = inject(ApiHelperService);

    addToCart(cart: NewCart): Observable<any> {
        const cartRequest: ApiAddToCartRequest = {
            cartTourServicesId: cart.cartTourServicesId,
            adults: cart.adults,
            children: cart.children,
            infants: cart.infants,
            tourInventoryId: cart.tourInventoryId,
            shipCompanyId: cart.shipCompanyId,
            shipId: cart.shipId,
            isCruisePassenger: cart.isCruisePassenger,
            addons: cart.addonList || [],
        };
        return this.httpClient
            .post(`${ApiRoutes.cart}AddToCart`, cartRequest)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getCart() {
        return this.httpClient
            .get<{ data: Cart[] }>(`${ApiRoutes.cart}GetCartList`)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    deleteFromCart(cartTourServiceId: number): Observable<any> {
        let params = new HttpParams();
        params = params.append('cartTourServicesId', cartTourServiceId);

        return this.httpClient
            .post(`${ApiRoutes.cart}DeleteCart`, null, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    resendEmail(bookingID: string): Observable<any> {
        let params = new HttpParams();
        params = params.append('reservationBookingId', bookingID);

        return this.httpClient
            .get(`${ApiRoutes.email}BookingConfirm_SendEmail`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
