import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { ApiHelperService } from '../api-helper.service';
import { catchError } from 'rxjs';
import { ApiRoutes } from 'src/app/core/constants';
import {
    FeatureInsert,
    Feature,
    PageFeatureInsert,
    PageFeatures,
    PageInsert,
} from '@app/core';
@Injectable({
    providedIn: 'root',
})
export class ApiFeaturesService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    getGlobalFeatureOverview() {
        return this.http
            .get<{ success: boolean; data: Feature[]; error?: string }>(
                `${ApiRoutes.cruiseCodeFeature}GetGlobalFeatureOverview`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    updateInsertGlobalFeature(featureInsert: FeatureInsert) {
        return this.http.post<{
            success: boolean;
            data: FeatureInsert;
            error?: string;
        }>(
            `${ApiRoutes.cruiseCodeFeature}UpdateInsertGlobalFeature`,
            featureInsert
        );
    }

    updateInsertGlobalPage(data: PageInsert) {
        return this.http.post<{
            success: boolean;
            data: Feature[];
            error?: string;
        }>(`${ApiRoutes.cruiseCodeFeature}UpdateInsertGlobalPage`, data);
    }

    updateInsertGlobalPageFeature(featureInsert: PageFeatureInsert) {
        return this.http.post<{
            success: boolean;
            data: PageFeatures;
            error?: string;
        }>(
            `${ApiRoutes.cruiseCodeFeature}UpdateInsertGlobalPageFeature`,
            featureInsert
        );
    }

    deleteGlobalFeature(globalFeatureId: string) {
        let params = new HttpParams();
        params = params.append('globalFeatureId', globalFeatureId);
        return this.http
            .post<{
                success: boolean;
                data: number;
                error?: string;
            }>(`${ApiRoutes.cruiseCodeFeature}DeleteGlobalFeature`, '', {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    deleteGlobalPage(globalPageId: string) {
        let params = new HttpParams();
        params = params.append('globalPageId', globalPageId);
        return this.http.post<{
            success: boolean;
            data: number;
            error?: string;
        }>(`${ApiRoutes.cruiseCodeFeature}DeleteGlobalPage`, '', {
            params: params,
        });
    }

    deleteGlobalPageFeature(globalPageFeatureId: string) {
        let params = new HttpParams();
        params = params.append('globalPageFeatureId', globalPageFeatureId);
        return this.http.post<{
            success: boolean;
            data: number;
            error?: string;
        }>(`${ApiRoutes.cruiseCodeFeature}DeleteGlobalPageFeature`, '', {
            params: params,
        });
    }
}
