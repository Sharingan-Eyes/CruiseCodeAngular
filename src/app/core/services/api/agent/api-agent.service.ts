import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import {
    Agent,
    Booking,
    AgentCompanyDashboardGeneralSummary,
    AgentCompanyDashboardTourSalesByProduct,
    AgentCompanyDashboardBookingStats,
    AgentBookingStatementListItem,
    AgentBookingStatementByMonthItem,
    AgentUser,
    ApiRoutes,
} from '@app/core';
import {
    AdditionalBookingDetails,
    AspNetUserModel,
    AgentCompanyDashboardSalesByDay,
    AgentCompanyDashboardSalesByMonth,
    CompleteBookingDetails,
    UserAgentMapping,
    B2CUser,
    Docks,
    Port,
    ApiBookingChargeRequest,
    ApiBookingChargeWithDiscountResponse,
} from '../../../models';
import { ApiHelperService } from '../api-helper.service';
import { Observable } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ApiAgentService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    getPartnerId() {
        return this.http
            .get<{ success: boolean; data: number; error?: string }>(
                `${ApiRoutes.agent}GetPartnerId`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAspNetUserIdByEmail(email: string) {
        let params = new HttpParams();
        params = params.append('email', email);

        return this.http
            .get<{
                success: boolean;
                data: string;
                error?: string;
            }>(`${ApiRoutes.agent}GetAspNetUserIdByEmail`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentCompanyDashboardGeneralSummary(
        partnerId: number,
        startDate: string,
        endDate: string,
        isBookingDateSearch: boolean
    ) {
        let params = new HttpParams();
        params = params.append('PartnerId', partnerId);
        params = params.append('StartDate', startDate);
        params = params.append('EndDate', endDate);
        params = params.append('IsBookingDateSearch', isBookingDateSearch);
        return this.http
            .get<{
                success: boolean;
                data: AgentCompanyDashboardGeneralSummary;
                error?: string;
            }>(`${ApiRoutes.agent}GetAgentCompanyDashboardGeneralSummary`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentCompanyDashboardTourSalesByProduct(
        partnerId: number,
        startDate: string,
        endDate: string,
        isBookingDateSearch: boolean
    ) {
        let params = new HttpParams();
        params = params.append('PartnerId', partnerId);
        params = params.append('StartDate', startDate);
        params = params.append('EndDate', endDate);
        params = params.append('IsBookingDateSearch', isBookingDateSearch);
        return this.http
            .get<{
                success: boolean;
                data: AgentCompanyDashboardTourSalesByProduct[];
                error?: string;
            }>(`${ApiRoutes.agent}GetAgentCompanyDashboardTourSalesByProduct`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentCompanyDashboardBookingStats(
        partnerId: number,
        startDate: string,
        endDate: string,
        isBookingDateSearch: boolean
    ) {
        let params = new HttpParams();
        params = params.append('PartnerId', partnerId);
        params = params.append('StartDate', startDate);
        params = params.append('EndDate', endDate);
        params = params.append('IsBookingDateSearch', isBookingDateSearch);
        return this.http
            .get<{
                success: boolean;
                data: AgentCompanyDashboardBookingStats;
                error?: string;
            }>(`${ApiRoutes.agent}GetAgentCompanyDashboardBookingStats`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentCompanyDashboardSalesByDay(
        partnerId: number,
        startDate: string,
        endDate: string,
        isBookingDateSearch: boolean
    ) {
        let params = new HttpParams();
        params = params.append('PartnerId', partnerId);
        params = params.append('StartDate', startDate);
        params = params.append('EndDate', endDate);
        params = params.append('IsBookingDateSearch', isBookingDateSearch);
        return this.http
            .get<{
                success: boolean;
                data: AgentCompanyDashboardSalesByDay[];
                error?: string;
            }>(`${ApiRoutes.agent}GetAgentCompanyDashboardSalesByDay`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentCompanyDashboardSalesByMonth(
        partnerId: number,
        startDate: string,
        endDate: string,
        isBookingDateSearch: boolean
    ) {
        let params = new HttpParams();
        params = params.append('PartnerId', partnerId);
        params = params.append('StartDate', startDate);
        params = params.append('EndDate', endDate);
        params = params.append('IsBookingDateSearch', isBookingDateSearch);
        return this.http
            .get<{
                success: boolean;
                data: AgentCompanyDashboardSalesByMonth[];
                error?: string;
            }>(`${ApiRoutes.agent}GetAgentCompanyDashboardSalesByMonth`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }
    getAgentBookingList(agentId: number, includeCancelled = true) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        params = params.append('IncludeCancelled', includeCancelled);
        return this.http
            .get<{ success: boolean; data: Booking[]; errors?: string[] }>(
                `${ApiRoutes.agent}GetAgentBookingList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingDetailByBookingNumber(bookingNumber: string) {
        let params = new HttpParams();
        params = params.append('BookingNumber', bookingNumber);
        return this.http
            .get<{
                success: boolean;
                data: AdditionalBookingDetails;
                errors?: string[];
            }>(`${ApiRoutes.agent}GetBookingDetailByBookingNumber`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentBookingStatementList(agentID: number, year: number) {
        let params = new HttpParams();
        params = params.append('agentId', agentID);
        params = params.append('year', year);
        return this.http
            .get<{
                success: boolean;
                data: AgentBookingStatementListItem[];
                errors?: string[];
            }>(`${ApiRoutes.agent}GetAgentBookingStatementList`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentStatementsByMonths(
        agentID: number,
        year: number,
        startDate: string,
        endDate: string
    ) {
        let params = new HttpParams();
        params = params.append('agentId', agentID);
        params = params.append('year', year);
        params = params.append('startDate', startDate);
        params = params.append('endDate', endDate);
        return this.http
            .get<{
                success: boolean;
                data: AgentBookingStatementByMonthItem[];
                errors?: string[];
            }>(`${ApiRoutes.agent}GetAgentStatementsDateRange`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    updateBooking(data: any) {
        return this.http
            .post<{
                success: boolean;
                data: Booking[];
                errors?: string[];
            }>(`${ApiRoutes.tourInventory}ManageBooking`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentDetails(agentId: number) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        return this.http
            .get<{
                success: boolean;
                data: Agent;
                errors?: string[];
            }>(`${ApiRoutes.agent}GetAgentById`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentUser(agentID: number, isInActive: boolean) {
        let params = new HttpParams();
        params = params.append('agentId', agentID);
        params = params.append('isInActive', isInActive);
        return this.http
            .get<{
                success: boolean;
                data: AgentUser[];
                errors?: string[];
            }>(`${ApiRoutes.agent}GetAgentUser`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentMappedUsersList(agentId: number, includeInactive: boolean) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        params = params.append('includeInactive', includeInactive);
        return this.http
            .get<{
                success: boolean;
                data: B2CUser[];
                errors?: string[];
            }>(`${ApiRoutes.agent}GetAgentMappedUsersList`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    deleteAgentMappedUser(agentId: number, userId: string) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        params = params.append('userId', userId);
        return this.http
            .post<{
                success: boolean;
                data: UserAgentMapping;
                errors?: string[];
            }>(`${ApiRoutes.agent}DeleteUserAgentMapping`, null, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    addAgentMappedUser(agentId: number, userId: string) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        params = params.append('userId', userId);
        return this.http
            .post<{
                success: boolean;
                data: UserAgentMapping;
                errors?: string[];
            }>(`${ApiRoutes.agent}AddUserAgentMapping`, null, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    setUserAgentMappingActive(
        agentId: number,
        userId: string,
        isActive: boolean
    ) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        params = params.append('userId', userId);
        params = params.append('active', isActive);
        return this.http
            .post<{
                success: boolean;
                data: UserAgentMapping;
                errors?: string[];
            }>(`${ApiRoutes.agent}SetUserAgentMappingActive`, null, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    updateAgentProfile(agent: Agent) {
        return this.http
            .post<{
                success: boolean;
                data: Agent[];
                errors?: string[];
            }>(`${ApiRoutes.agent}UpdateAgentProfile`, agent)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingChargeAmount(data: CompleteBookingDetails): Observable<{
        success: boolean;
        data: ApiBookingChargeWithDiscountResponse[];
        errors?: string[];
    }> {
        return this.http
            .post<{
                success: boolean;
                data: {
                    success: boolean;
                    data: ApiBookingChargeWithDiscountResponse[];
                    errors?: string[];
                };
                errors?: string[];
            }>(`${ApiRoutes.agent}GetBookingChargeAmount`, data)
            .pipe(
                map((res) => res.data),
                catchError(this.apiHelperService.handleError)
            );
    }

    saveBooking(data: CompleteBookingDetails) {
        return this.http
            .post<{
                success: boolean;
                data: CompleteBookingDetails;
                error?: string;
            }>(`${ApiRoutes.agent}ManageBooking`, data)
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentDocks(agentId: number) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        return this.http
            .get<{
                success: boolean;
                data: Docks[];
                errors?: string[];
            }>(`${ApiRoutes.agent}GetDocks`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAgentPorts(agentId: number) {
        let params = new HttpParams();
        params = params.append('agentId', agentId);
        return this.http
            .get<{
                success: boolean;
                data: Port[];
                errors?: string[];
            }>(`${ApiRoutes.agent}GetPort`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
