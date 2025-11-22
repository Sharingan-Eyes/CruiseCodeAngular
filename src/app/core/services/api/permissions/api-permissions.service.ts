import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import {
    ApiRoutes,
    Role,
    RoleBasedFeature,
    RoleLinkingFeatureInsert,
    RoleLinkingPageFeatureInsert,
    RoleLinkingPageInsert,
    toFeature,
} from '@app/core';

@Injectable({
    providedIn: 'root',
})
export class ApiPermissionsService {
    private http = inject(HttpClient);

    getAllAvailableRoles(companyId: string) {
        let params = new HttpParams();
        params = params.append('companyId', companyId);

        return this.http.get<{
            success: boolean;
            data: Role[];
            error?: string;
        }>(`${ApiRoutes.aspNetUser}GetAspNetUserRolesForCompany`, {
            params: params,
        });
    }

    getRolePermissions(companyUniqueId: string, roleId: string) {
        let params = new HttpParams();
        params = params.append('companyUniqueId', companyUniqueId);
        params = params.append('roleId', roleId);

        return this.http
            .get<{
                success: boolean;
                data: RoleBasedFeature[];
                error?: string;
            }>(`${ApiRoutes.cruiseCodeFeature}GetRoleLinkingFeatureOverview`, {
                params: params,
            })
            .pipe(map((res) => toFeature(res.data)));
    }

    updateInsertRoleBasedFeature(
        roleLinkingFeatureInsert: RoleLinkingFeatureInsert
    ) {
        return this.http.post<{
            success: boolean;
            data: RoleLinkingFeatureInsert;
            error?: string;
        }>(
            `${ApiRoutes.cruiseCodeFeature}UpdateInsertRoleLinkingFeature`,
            roleLinkingFeatureInsert
        );
    }

    updateInsertRoleBasedPage(roleLinkingPageInsert: RoleLinkingPageInsert) {
        return this.http.post<{
            success: boolean;
            data: RoleLinkingPageInsert;
            error?: string;
        }>(
            `${ApiRoutes.cruiseCodeFeature}UpdateInsertRoleLinkingPage`,
            roleLinkingPageInsert
        );
    }

    updateInsertRoleBasedPageFeature(
        roleLinkingPageFeatureInsert: RoleLinkingPageFeatureInsert
    ) {
        return this.http.post<{
            success: boolean;
            data: RoleLinkingPageFeatureInsert;
            error?: string;
        }>(
            `${ApiRoutes.cruiseCodeFeature}UpdateInsertRoleLinkingPageFeature`,
            roleLinkingPageFeatureInsert
        );
    }

    deleteRoleBasedFeature(roleLinkingFeatureId: string) {
        let params = new HttpParams();
        params = params.append('roleLinkingFeatureId', roleLinkingFeatureId);
        return this.http.post<{
            success: boolean;
            data: number;
            error?: string;
        }>(`${ApiRoutes.cruiseCodeFeature}DeleteRoleLinkingFeature`, '', {
            params: params,
        });
    }

    deleteRoleBasedPage(roleLinkingPageId: string) {
        let params = new HttpParams();
        params = params.append('roleLinkingPageId', roleLinkingPageId);
        return this.http.post<{
            success: boolean;
            data: number;
            error?: string;
        }>(`${ApiRoutes.cruiseCodeFeature}DeleteRoleLinkingPage`, '', {
            params: params,
        });
    }

    deleteRoleBasedPageFeature(roleLinkingPageFeatureId: string) {
        let params = new HttpParams();
        params = params.append(
            'roleLinkingPageFeatureId',
            roleLinkingPageFeatureId
        );
        return this.http.post<{
            success: boolean;
            data: number;
            error?: string;
        }>(`${ApiRoutes.cruiseCodeFeature}DeleteRoleLinkingPageFeature`, '', {
            params: params,
        });
    }
}
