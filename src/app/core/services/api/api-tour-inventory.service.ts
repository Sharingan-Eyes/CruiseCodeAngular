import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import {
    BookingDetails,
    TourInventory,
    TourInventoryDetails,
    ShipCompany,
    ShipItinerary,
    Ship,
    CruiseDate,
    Region,
    Port,
    AvailableDate,
    ReviewCount,
    ReviewComment,
    TourDetails,
    StatesList,
    CountryList,
    Policy,
    Itinerary,
    TourTimes,
    ApiRoutes,
} from '@app/core';
import {
    ApiPickupLocationItem,
    Booking,
    DiscountCodeDetails,
    ShipByTour,
} from '../../models';
import { ApiHelperService } from './api-helper.service';

@Injectable({
    providedIn: 'root',
})
export class ApiTourInventoryService {
    private http = inject(HttpClient);
    private apiHelperService = inject(ApiHelperService);

    getShipCompanyList() {
        return this.http
            .get<{ success: boolean; data: ShipCompany[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetShipCompanyList`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getShipListByCompany(companyId: number) {
        let params = new HttpParams();
        params = params.append('ShipCompanyId', companyId);
        return this.http
            .get<{ success: boolean; data: Ship[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetShipListByShipCompanyId`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getShipListByTourId(
        companyId: string,
        tourId: number,
        inventoryDate: string
    ) {
        let params = new HttpParams();
        params = params.append('companyId', companyId);
        params = params.append('tourId', tourId);
        params = params.append('inventoryDate', inventoryDate);
        return this.http.get<{
            success: boolean;
            data: ShipByTour[];
            error?: string;
        }>(`${ApiRoutes.tourInventory}GetShipList`, {
            params: params,
        });
    }

    getShipListByTourInventoryId(
        tourInventoryId: number,
        inventoryDate: string
    ) {
        let params = new HttpParams();
        params = params.append('tourInventoryId', tourInventoryId);
        params = params.append('inventoryDate', inventoryDate);
        return this.http.get<{
            success: boolean;
            data: ShipByTour[];
            error?: string;
        }>(`${ApiRoutes.tourInventory}GetShipList`, {
            params: params,
        });
    }

    getShipItineraryDatesList(shipCompanyName: string, shipName: string) {
        let params = new HttpParams();
        params = params.append('ShipCompanyName', shipCompanyName);
        params = params.append('ShipName', shipName);
        return this.http
            .get<{ success: boolean; data: CruiseDate[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetShipItineraryDatesList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getRegions() {
        return this.http
            .get<{ success: boolean; data: Region[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetRegions`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getPorts(region: string) {
        let params = new HttpParams();
        params = params.append('region', region);
        return this.http
            .get<{ success: boolean; data: Port[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetPorts`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getAvailableDatesByPort(port: string) {
        let params = new HttpParams();
        params = params.append('port', port);
        return this.http
            .get<{ success: boolean; data: AvailableDate[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetAvailableDatesByPort`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getShipItineraryDates(shipCompanyId: number, shipId: number) {
        let params = new HttpParams();
        params = params.append('shipCompanyId', shipCompanyId);
        params = params.append('shipId', shipId);
        return this.http
            .get<{ success: boolean; data: ShipItinerary[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetShipItineraryDates`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourInventoryListByCruise(
        shipCompanyId: number,
        shipId: number,
        refId: string,
        bookingDate: string
    ) {
        let params = new HttpParams();
        params = params.append('Type', 'cruise');
        params = params.append('ShipCompanyId', shipCompanyId);
        params = params.append('ShipId', shipId);
        params = params.append('RefId', refId);
        if (
            bookingDate !== '' &&
            bookingDate !== undefined &&
            bookingDate !== null
        ) {
            params = params.append('BookingDate', bookingDate);
        }
        return this.http
            .get<{ success: boolean; data: TourInventory[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetTourInventoryList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourInventoryListByPort(portId: number, bookingDate: string) {
        let params = new HttpParams();
        params = params.append('Type', 'port');
        params = params.append('PortId', portId);
        params = params.append('BookingDate', bookingDate);
        return this.http
            .get<{ success: boolean; data: TourInventory[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetTourInventoryList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getShipItineraryDatesByRefId(refId: string) {
        let params = new HttpParams();
        params = params.append('refId', refId);
        return this.http
            .get<{ success: boolean; data: Itinerary[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetShipItineraryDatesByRefId`,
                {
                    params: params,
                }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourDetail(tourInventoryID: number, IsArrivingByCruise: boolean) {
        let params = new HttpParams();
        params = params.append('tourInventoryID', tourInventoryID);
        params = params.append('IsArrivingByCruise', IsArrivingByCruise);
        return this.http
            .get<{
                success: boolean;
                data: TourInventoryDetails;
                errors?: string[];
            }>(`${ApiRoutes.tourInventory}GetTourInventoryDetail`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourTimes(
        companyId: string,
        tourId: number,
        portId: number | null,
        totalSeats: number,
        bookingDate: string
    ) {
        let params = new HttpParams();
        params = params.append('CompanyId', companyId);
        params = params.append('TourId', tourId);
        if (portId) {
            params = params.append('portId', portId);
        }
        params = params.append('TotalSeats', totalSeats);
        params = params.append('bookingDate', bookingDate);
        return this.http
            .get<{ success: boolean; data: TourTimes[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetTourInventoryTimeList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourReviews(tourId: number) {
        let params = new HttpParams();
        params = params.append('tourId', tourId);
        return this.http
            .get<{ success: boolean; data: ReviewComment[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetTourReviewList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourReviewCount(tourId: number) {
        let params = new HttpParams();
        params = params.append('tourId', tourId);
        return this.http
            .get<{ success: boolean; data: ReviewCount; error?: string }>(
                `${ApiRoutes.tourInventory}GetTourReviewCount`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTourDetail1(tourId: number) {
        let params = new HttpParams();
        params = params.append('tourId', tourId);
        return this.http
            .get<{ success: boolean; data: TourDetails; error?: string }>(
                `${ApiRoutes.tourInventory}GetTour`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    validateDiscount(discountCode: string, companyId: string) {
        let params = new HttpParams();
        params = params.append('discountCode', discountCode);
        params = params.append('companyId', companyId);
        return this.http
            .get<{
                success: boolean;
                data: DiscountCodeDetails;
                error?: string;
            }>(`${ApiRoutes.tourInventory}ValidateDiscount`, { params: params })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getCountryList() {
        return this.http
            .get<{ success: boolean; data: CountryList[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetCountryList`
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getStateList(CountryId: number) {
        let params = new HttpParams();
        params = params.append('CountryId', CountryId);
        return this.http
            .get<{ success: boolean; data: StatesList[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetStateList`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingChargeAmount(data: any) {
        return this.http
            .post<{
                success: boolean;
                data: { success: boolean; data: number; error?: string[] };
                error?: string;
            }>(`${ApiRoutes.tourInventory}GetBookingChargeAmount`, data)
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

    getPickUpLocationList(tourId: number, isArrivingByCruise: boolean) {
        let params = new HttpParams();
        params = params.append('tourId', tourId);
        params = params.append('isArrivingByCruise', isArrivingByCruise);
        return this.http
            .get<{
                success: boolean;
                data: ApiPickupLocationItem[];
                error?: string;
            }>(`${ApiRoutes.tourInventory}GetPickUpLocationList`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }
    getPickUpLocationListByTourInventoryId(
        tourInventoryId: number,
        isArrivingByCruise: boolean
    ) {
        let params = new HttpParams();
        params = params.append('tourInventoryId', tourInventoryId);
        params = params.append('isArrivingByCruise', isArrivingByCruise);
        return this.http
            .get<{
                success: boolean;
                data: ApiPickupLocationItem[];
                error?: string;
            }>(`${ApiRoutes.tourInventory}GetPickUpLocationList`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    addTourBooking(data: any) {
        return this.http
            .post<{ success: boolean; data: Booking[]; error?: string }>(
                `${ApiRoutes.tourInventory}Booking`,
                data
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    postTourReview(tourInventoryId: number, data: any) {
        let params = new HttpParams();
        params = params.append('tourInventoryId', tourInventoryId);

        return this.http
            .post<{ success: boolean; data: ReviewComment[]; error?: string }>(
                `${ApiRoutes.tourInventory}PostTourReview`,
                data,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getTermsOfUse(CompanyId: string) {
        let params = new HttpParams();
        params = params.append('CompanyId', CompanyId);

        return this.http
            .get<{ success: boolean; data: Policy[]; error?: string }>(
                `${ApiRoutes.tourInventory}GetPrivacyPolicy`,
                { params: params }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }

    resendEmail(bookingID: string, isInhouseAgent: boolean) {
        let params = new HttpParams();
        params = params.append('reservationBookingId', bookingID);
        params = params.append('isInhouseAgent', isInhouseAgent);
        return this.http
            .get(`${ApiRoutes.email}BookingConfirm_SendEmail`, {
                params: params,
            })
            .pipe(catchError(this.apiHelperService.handleError));
    }

    getBookingByBookingId(bookingId: string) {
        let params = new HttpParams();
        params = params.append('bookingId', bookingId);
        return this.http
            .get<{ data: BookingDetails[] }>(
                `${ApiRoutes.tourInventory}GetBookingByBookingId`,
                {
                    params,
                }
            )
            .pipe(catchError(this.apiHelperService.handleError));
    }
}
