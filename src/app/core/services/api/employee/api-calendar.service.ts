import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { CruiseEvents, Docks, CompanyPort } from '../../../models';
import { ApiHelperService } from '../api-helper.service';
import { ApiRoutes } from '../../../constants';

@Injectable({
    providedIn: 'root',
})
export class ApiCruiseCalendarService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    loadCruiseScheduleCalendar(
        companyUniqueID: string,
        startDate: string,
        endDate: string,
        portID: number,
        excludeCanceled: boolean
    ) {
        let params = new HttpParams();
        params = params.append('companyUniqueID', companyUniqueID);
        params = params.append('startDate', startDate);
        params = params.append('endDate', endDate);
        params = params.append('portID', portID);
        params = params.append('excludeCanceled', excludeCanceled);

        return this.http
            .get<{ success: boolean; data: CruiseEvents[]; error?: string }>(
                `${ApiRoutes.employee}LoadCruiseScheduleCalendar`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getDocks(companyUniqueID: string) {
        let params = new HttpParams();
        params = params.append('cuid', companyUniqueID);

        return this.http
            .get<{ success: boolean; data: Docks[]; error?: string }>(
                `${ApiRoutes.employee}GetDocks`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getPorts(companyUniqueId: string) {
        let params = new HttpParams();
        params = params.append('companyID', companyUniqueId);
        return this.http.get<{
            success: boolean;
            data: CompanyPort[];
            error?: string;
        }>(`${ApiRoutes.dtd}LoadCruisePortData`, { params: params });
    }
}
