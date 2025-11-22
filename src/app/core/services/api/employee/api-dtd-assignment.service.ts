import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { DTDdockDetails } from '../../../models';
import { ApiHelperService } from '../api-helper.service';
import { ApiRoutes } from '../../../constants';

@Injectable({
    providedIn: 'root',
})
export class ApiDtdAssignmentService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    // Alkesh is not done with these yet
    getDTDAssignmentDockDetail(
        companyUniqueID: string,
        portID: number,
        dtdAssignmentDate: string,
        shipId: number
    ) {
        let params = new HttpParams();
        params = params.append('companyUniqueID', companyUniqueID);
        params = params.append('PortId', portID);
        params = params.append('AssignmentDate', dtdAssignmentDate);
        params = params.append('ShipId', shipId);

        return this.http
            .get<{ success: boolean; data: DTDdockDetails; error?: string }>(
                `${ApiRoutes.employee}GetDockAssignmentDetail`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    saveDockAssignmentDetail(
        companyUniqueID: string,
        portId: number,
        assignmentDate: string,
        shipId: number,
        dockId: number
    ) {
        let params = new HttpParams();
        params = params.append('companyUniqueID', companyUniqueID);
        params = params.append('PortId', portId);
        params = params.append('AssignmentDate', assignmentDate);
        params = params.append('ShipId', shipId);
        params = params.append('DockId', dockId);

        return this.http
            .post<{ success: boolean; data: string; error?: string }>(
                `${ApiRoutes.employee}SaveDockAssignmentDetail`,
                null,
                {
                    params: params,
                }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
