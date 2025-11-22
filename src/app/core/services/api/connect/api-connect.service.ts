import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import {
    GeneratedApiKey,
    RequestApiKey,
    RequestedApiKey,
} from '../../../models';
import { ApiHelperService } from '../api-helper.service';
import { ApiRoutes } from '../../../constants';

@Injectable({
    providedIn: 'root',
})
export class ApiConnectService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    requestApiKey(config: RequestApiKey, testKey: boolean) {
        return this.http
            .post(`${ApiRoutes.connect}RequestApiKey`, config, {
                params: {
                    testKey,
                },
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getApiKeyRequest(associatedUserId: string, testKey: boolean) {
        return this.http
            .get<RequestedApiKey>(`${ApiRoutes.connect}GetApiKeyRequest`, {
                params: {
                    associatedUserId,
                    testKey,
                },
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    generateApiKey(isTest: boolean) {
        return this.http
            .get<GeneratedApiKey>(`${ApiRoutes.connect}GenerateApiKey`, {
                params: {
                    testKey: isTest,
                },
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
