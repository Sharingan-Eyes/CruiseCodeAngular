import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { catchError, tap } from 'rxjs/operators';
import { GrantType } from '@azure/msal-common/dist/utils/Constants';
import { AuthorizationCodeRequest } from '@azure/msal-browser';
import {
    protectedResources,
    b2cPolicies,
    msalConfig,
} from '../../../../auth-config';
import {
    ApiCreateB2CUserRequest,
    AspNetUserAlt,
    AspNetUserModel,
    B2CUser,
    BookingDetails,
    CompleteBookingDetails,
} from '../../../models';
import { ApiHelperService } from '../api-helper.service';
import { ApiRoutes } from '../../../constants';
import { AuthService } from '../../auth.service';

@Injectable({
    providedIn: 'root',
})
export class ApiB2CService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);
    private authService = inject(AuthService);

    // All that is needed here is email, first name, last name (set userName and id to an empty string).
    // Set those on the userModel when passing it in
    // If more is needed use the update user
    createB2CUser(user: ApiCreateB2CUserRequest) {
        return this.http
            .post<{ success: boolean; data: B2CUser; error?: string }>(
                `${ApiRoutes.b2c}CreateB2CUser`,
                user
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    signInROPCFirstTimeCheckout(username: string, password: string) {
        const body = {
            username: username,
            password: password,
            grant_type: GrantType.RESOURCE_OWNER_PASSWORD_GRANT,
            scope: 'openid ' + msalConfig.auth.clientId + ' offline_access',
            client_id: msalConfig.auth.clientId,
            response_type: 'code',
        };

        const authHeaders = new HttpHeaders().set(
            'content-type',
            'application/x-www-form-urlencoded'
        );

        return this.http
            .post<{ code: string; data: B2CUser }>(
                `${b2cPolicies.names.signInROPCFirstTimeCheckout}/oauth2/v2.0/token`,
                null,
                { headers: authHeaders, params: body }
            )
            .pipe(
                tap((result) => {
                    const authRequest: AuthorizationCodeRequest = {
                        code: result.code,
                        redirectUri: '/auth',
                        scopes: [
                            protectedResources.cruiseCodeWebApi.scopes.read[0],
                            protectedResources.cruiseCodeWebApi.scopes.write[0],
                        ],
                        authority:
                            b2cPolicies.names.signInROPCFirstTimeCheckout,
                    };
                    this.authService.setActiveAcountByToken(authRequest);
                }),
                catchError(this.apiHelperService.handleError)
            );
    }

    checkIfB2CUserExists(email: string) {
        let params = new HttpParams();
        params = params.append('email', email);
        return this.http
            .get<{ success: boolean; data: boolean; error?: string }>(
                `${ApiRoutes.b2c}CheckIfB2CUserExists`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getB2CUser() {
        return this.http
            .get<{ success: boolean; data: B2CUser; error?: string }>(
                `${ApiRoutes.b2c}GetB2CUser`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    // Update the b2c user
    updateB2Cuser(user: B2CUser) {
        return this.http
            .post<{ success: boolean; data: B2CUser; error?: string }>(
                `${ApiRoutes.b2c}UpdateB2CUser`,
                user
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingList(
        email: string,
        config: { isFuture: boolean; isCancelled: boolean }
    ) {
        let params = new HttpParams();
        params = params.append('email_phone', email);
        params = params.append('isFuture', config.isFuture);
        params = params.append('isCancel', config.isCancelled);

        return this.http
            .get<{ success: boolean; data: BookingDetails[]; error?: string }>(
                `${ApiRoutes.guestDashboard}GetBooking`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBooking(reservationBookingId: string) {
        let params = new HttpParams();
        params = params.append('reservationBookingId', reservationBookingId);

        return this.http
            .get<{ success: boolean; data: BookingDetails[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetBooking`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
