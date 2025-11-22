import { Injectable, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import {
    AuthService,
    TourDetails,
    TourInventoryDetails,
    ApiTourInventoryService,
    TourReview,
    TourReviewsCount,
    TourTimes,
    UIState,
    ReviewCount,
    PortSearch,
    CruiseSearch,
    ConfirmationDialogMessages,
} from '@app/core';
import { BehaviorSubject, filter, lastValueFrom, map, take } from 'rxjs';

@Injectable()
export class ExcursionService {
    tourInventoryService = inject(ApiTourInventoryService);
    uiState = inject(UIState);
    authService = inject(AuthService);
    activatedRoute = inject(ActivatedRoute);

    tourInventoryDetails$ = new BehaviorSubject<
        TourInventoryDetails | undefined
    >(undefined);
    tourDetails$ = new BehaviorSubject<TourDetails | undefined>(undefined);
    tourReviews$ = new BehaviorSubject<TourReview[] | undefined>(undefined);
    tourReviewsCount$ = new BehaviorSubject<TourReviewsCount | undefined>(
        undefined
    );
    tourTimes$ = new BehaviorSubject<TourTimes[] | undefined>(undefined);
    searchParams$ = new BehaviorSubject<
        | ((PortSearch | CruiseSearch) & { isArrivingByCruise: boolean })
        | undefined
    >(undefined);

    loadTourData(
        tourInventoryId: number,
        searchParams: (PortSearch | CruiseSearch) & {
            isArrivingByCruise: boolean;
        }
    ): Promise<{
        tourInventoryDetails: TourInventoryDetails;
        tourDetails: TourDetails;
        tourReviews: TourReview[];
        tourReviewsCount: TourReviewsCount;
        tourTimes: TourTimes[];
    }> {
        this.uiState.showLoadingIndicator();
        this.searchParams$.next(searchParams);
        return this.getTourInventoryDetails(
            tourInventoryId,
            searchParams.isArrivingByCruise
        ).then((tourInventoryDetails) => {
            const tourId = tourInventoryDetails.tourID;
            return Promise.all([
                this.getTourDetails(tourId),
                this.getTourReviews(tourId),
                this.getTourReviewsCount(tourId),
                this.getTourTimes(
                    tourInventoryDetails.companyUniqueID,
                    tourId,
                    tourInventoryDetails.portId,
                    tourInventoryDetails.tourInventoryDate
                ),
            ]).then(
                ([tourDetails, tourReviews, tourReviewsCount, tourTimes]) => {
                    this.uiState.hideLoadingIndicator();
                    return {
                        tourInventoryDetails,
                        tourDetails,
                        tourReviews,
                        tourReviewsCount,
                        tourTimes,
                    };
                }
            );
        });
    }

    getTourInventoryDetails(
        tourInventoryId: number,
        arrivingByCruise: boolean
    ): Promise<TourInventoryDetails> {
        this.tourInventoryDetails$.next(undefined);
        return lastValueFrom(
            this.tourInventoryService
                .getTourDetail(tourInventoryId, arrivingByCruise)
                .pipe(map((res) => res.data))
        ).then((res) => {
            this.tourInventoryDetails$.next(res);
            return res;
        });
    }

    getTourDetails(tourId: number): Promise<TourDetails> {
        this.tourDetails$.next(undefined);
        return lastValueFrom(
            this.tourInventoryService
                .getTourDetail1(tourId)
                .pipe(map((res) => res.data))
        ).then((res) => {
            this.tourDetails$.next(res);
            return res;
        });
    }

    getTourReviews(tourId: number): Promise<TourReview[]> {
        this.tourReviews$.next(undefined);
        return lastValueFrom(
            this.tourInventoryService
                .getTourReviews(tourId)
                .pipe(map((res) => res.data || []))
        ).then((res) => {
            this.tourReviews$.next(res);
            return res;
        });
    }

    getTourReviewsCount(tourId: number): Promise<ReviewCount> {
        this.tourReviewsCount$.next(undefined);
        return lastValueFrom(
            this.tourInventoryService
                .getTourReviewCount(tourId)
                .pipe(map((res) => res.data))
        ).then((res) => {
            this.tourReviewsCount$.next(res);
            return res;
        });
    }

    getTourTimes(
        companyId: string,
        tourId: number,
        portId: number,
        bookingDate: string,
        totalSeats = 2 // default to 2 adults
    ): Promise<TourTimes[]> {
        this.tourTimes$.next([]);
        return lastValueFrom(
            this.tourInventoryService
                .getTourTimes(
                    companyId,
                    tourId,
                    portId,
                    totalSeats,
                    bookingDate
                )
                .pipe(map((res) => res.data))
        ).then((res) => {
            this.tourTimes$.next(res);
            return res;
        });
    }

    writeReview(): void {
        // API Param = tourId
        // API Value = tourInventoryID
        const tourInventoryID =
            this.tourInventoryDetails$.getValue()?.tourInventoryID;
        if (!tourInventoryID) {
            return;
        }

        const cruiseCodeUserId = this.authService.getUserId();
        if (!cruiseCodeUserId) {
            this.authService.authInProgress$
                .pipe(
                    filter((isInProgress) => !isInProgress),
                    take(1)
                )
                .subscribe(() => {
                    this.uiState.openConfirmationDialog({
                        title: ConfirmationDialogMessages.b2c.excursions
                            .writeReview.title,
                        description:
                            ConfirmationDialogMessages.b2c.excursions
                                .writeReview.description,
                        buttons: [
                            {
                                text: ConfirmationDialogMessages.b2c.excursions
                                    .writeReview.buttons.cancel,
                                onClick: () => {},
                                isPrimary: true,
                            },
                            {
                                text: ConfirmationDialogMessages.b2c.excursions
                                    .writeReview.buttons.loginSignUp,
                                onClick: () => {
                                    const currentPath =
                                        this.activatedRoute.snapshot.url
                                            .map((url) => url.path)
                                            .join('/');
                                    this.authService.loginWithRedirect(
                                        this.authService.reviewPopupRequest,
                                        encodeURI(`/${currentPath}/writereview`)
                                    );
                                },
                                isPrimary: false,
                            },
                        ],
                    });
                });
        } else {
            const account = this.authService.getAccount();
            this.uiState.openWriteReviewModal({
                tourId: tourInventoryID,
                name: account?.name || '',
                email: account?.username || '',
            });
        }
    }
}
