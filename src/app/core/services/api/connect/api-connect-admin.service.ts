import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { ApiHelperService } from '../api-helper.service';
import { ApiRoutes } from '../../../constants';
import { RequestedApiKey } from 'src/app/core/models';

@Injectable({
    providedIn: 'root',
})
export class ApiConnectAdminService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    getApiKeyRequests() {
        return this.http
            .get<RequestedApiKey[]>(`${ApiRoutes.connect}GetApiKeyRequests`)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    authorizeApiKeyRequest(apiKeyRequestId: string) {
        return this.http
            .get(`${ApiRoutes.connect}AuthorizeApiKeyRequest`, {
                params: {
                    apiKeyRequestId,
                },
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    denyApiKeyRequest(apiKeyRequestId: string) {
        return this.http
            .get(`${ApiRoutes.connect}DenyApiKeyAccess`, {
                params: {
                    apiKeyRequestId,
                },
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
