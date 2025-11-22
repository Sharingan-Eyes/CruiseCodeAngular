import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError } from 'rxjs';
import { B2CUser } from '../../models';
import { ApiHelperService } from './api-helper.service';
import { ApiRoutes } from '../../constants';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class ApiAspNetUserService {
    private apiHelperService = inject(ApiHelperService);
    private http = inject(HttpClient);

    getAspNetUser() {
        return this.http
            .get<{ success: boolean; data: B2CUser; error?: string }>(
                `${ApiRoutes.aspNetUser}GetAspNetUser`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAspNetUserByEmail(email: string | null) {
        let params = new HttpParams();
        if (email !== null) {
            params = params.append('email', email);
        }

        return this.http
            .get<{ success: boolean; data: B2CUser; error?: string }>(
                `${ApiRoutes.aspNetUser}GetAspNetUserByEmail`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    sendForgotPasswordEmail(email: string) {
        // For now we will only have this link for resetting passwords
        const passwordResetCallbackUrl = environment.resetUserPasswordLink;
        let params = new HttpParams();
        params = params.append('email', email);
        params = params.append('callbackUrl', passwordResetCallbackUrl);

        return this.http
            .get<{ success: boolean; data: string; error?: string }>(
                `${ApiRoutes.email}SendEmail_ForgotPassword`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
