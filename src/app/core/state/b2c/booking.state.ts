import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, lastValueFrom, map, of, tap } from 'rxjs';
import {
    ApiB2CService,
    ApiB2CModifyBookingService,
    AuthService,
} from '../../services';
import { UIState } from '../ui.state';
import {
    B2CBookingGroup,
    BookingDetails,
    CancellationReason,
    DeleteBookingItem,
} from '../../models';
import { B2CProfileState } from './profile.state';
import { ErrorDialogMessages } from '@app/core';

@Injectable({
    providedIn: 'root',
})
export class B2CBookingState {
    apiB2CService = inject(ApiB2CService);
    profileState = inject(B2CProfileState);
    uiState = inject(UIState);
    authService = inject(AuthService);
    apiModifyBookingService = inject(ApiB2CModifyBookingService);

    futureBookings$ = new BehaviorSubject<B2CBookingGroup[]>([]);
    pastBookings$ = new BehaviorSubject<B2CBookingGroup[]>([]);

    modals$ = new BehaviorSubject<{
        cancelBooking: {
            isOpen: boolean;
            context?: {
                cancellationReasons: CancellationReason[];
                reservationBookingId: string;
                userId: string;
                successCallback: () => void;
            };
        };
    }>({
        cancelBooking: {
            isOpen: false,
        },
    });

    getBookings(): Promise<{
        futureBookings: BookingDetails[];
        pastBookings: BookingDetails[];
    }> {
        this.uiState.showLoadingIndicator();
        return this.getEmail().then((email) => {
            if (!email) {
                return {
                    futureBookings: [],
                    pastBookings: [],
                };
            }
            return Promise.all([
                lastValueFrom(
                    this.apiB2CService
                        .getBookingList(email, {
                            isFuture: true,
                            isCancelled: false,
                        })
                        .pipe(map((res) => res.data))
                ),
                lastValueFrom(
                    this.apiB2CService
                        .getBookingList(email, {
                            isFuture: false,
                            isCancelled: false,
                        })
                        .pipe(map((res) => res.data))
                ),
                lastValueFrom(
                    this.apiB2CService
                        .getBookingList(email, {
                            isFuture: false,
                            isCancelled: true,
                        })
                        .pipe(map((res) => res.data))
                ),
                lastValueFrom(
                    this.apiB2CService
                        .getBookingList(email, {
                            isFuture: true,
                            isCancelled: true,
                        })
                        .pipe(map((res) => res.data))
                ),
            ])
                .then(
                    ([
                        futureBookings,
                        pastBookings,
                        cancelledPastBookings,
                        cancelledFutureBookings,
                    ]) => {
                        this.futureBookings$.next(
                            this.formatBookings(futureBookings)
                        );
                        this.pastBookings$.next([
                            ...this.formatBookings(pastBookings),
                            ...this.formatBookings(cancelledPastBookings, true),
                            ...this.formatBookings(
                                cancelledFutureBookings,
                                true
                            ),
                        ]);
                        this.uiState.hideLoadingIndicator();
                        return Promise.resolve({
                            futureBookings: futureBookings,
                            pastBookings: pastBookings,
                        });
                    }
                )
                .catch((err) => {
                    this.uiState.hideLoadingIndicator();
                    return Promise.reject(err);
                });
        });
    }

    formatBookings(
        bookings: BookingDetails[],
        cancelled = false
    ): B2CBookingGroup[] {
        if (!bookings || bookings.length === 0) {
            return [];
        }
        return Object.entries(
            bookings.reduce<Record<string, BookingDetails[]>>((acc, curr) => {
                if (curr.reservationBookingId in acc) {
                    acc[curr.reservationBookingId] = [
                        ...acc[curr.reservationBookingId],
                        curr,
                    ];
                } else {
                    acc[curr.reservationBookingId] = [curr];
                }
                return acc;
            }, {})
        ).reduce<B2CBookingGroup[]>(
            (acc, [reservationBookingId, bookingDetails]) => {
                acc.push({
                    reservationBookingId: reservationBookingId,
                    bookings: bookingDetails,
                    bookingAmount: bookingDetails.reduce(
                        (bookingAmountAcc, bookingAmountCurr) => {
                            bookingAmountAcc +=
                                bookingAmountCurr.bookingAmountDetail
                                    .bookingAmount;
                            return bookingAmountAcc;
                        },
                        0
                    ),
                    tax: bookingDetails.reduce(
                        (bookingAmountAcc, bookingAmountCurr) => {
                            bookingAmountAcc +=
                                bookingAmountCurr.bookingAmountDetail.tax;
                            return bookingAmountAcc;
                        },
                        0
                    ),
                    fee: bookingDetails.reduce(
                        (bookingAmountAcc, bookingAmountCurr) => {
                            bookingAmountAcc +=
                                bookingAmountCurr.bookingAmountDetail.fee;
                            return bookingAmountAcc;
                        },
                        0
                    ),
                    discount: bookingDetails.reduce(
                        (bookingAmountAcc, bookingAmountCurr) => {
                            bookingAmountAcc +=
                                bookingAmountCurr.bookingAmountDetail.discount;
                            return bookingAmountAcc;
                        },
                        0
                    ),
                    totalCost:
                        bookingDetails?.[0]?.bookingAmountDetail.totalCost || 0,
                    accountType: bookingDetails?.[0]?.accountType || '',
                    cancelled: cancelled,
                });
                return acc;
            },
            []
        );
    }
    cancelBooking(
        reservationBookingId: string,
        successCallback: () => void
    ): void {
        lastValueFrom(this.getCancellationReason()).then(
            (cancellationReasons) => {
                this.openCancelBookingModal(
                    reservationBookingId,
                    cancellationReasons,
                    successCallback
                );
            }
        );
    }

    openCancelBookingModal(
        reservationBookingId: string,
        cancellationReasons: CancellationReason[],
        successCallback: () => void
    ): void {
        const userId = this.authService.getUserId() || '';
        if (!userId) {
            return;
        }
        this.modals$.next({
            ...this.modals$.getValue(),
            cancelBooking: {
                isOpen: true,
                context: {
                    cancellationReasons: cancellationReasons,
                    reservationBookingId: reservationBookingId,
                    userId: userId,
                    successCallback: successCallback,
                },
            },
        });
    }

    closeCancelBookingModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            cancelBooking: {
                isOpen: false,
            },
        });
    }

    submitCancelBooking(
        deleteBookingItem: DeleteBookingItem,
        successCallback: () => void
    ): Promise<void> {
        return lastValueFrom(
            this.apiModifyBookingService.deleteBooking(deleteBookingItem)
        )
            .then((res) => {
                if (res.success === false || res.error) {
                    throw res.error;
                }
                successCallback();
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.manageBooking.cancelBooking
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.manageBooking
                                  .cancelBooking.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.manageBooking
                                .cancelBooking.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                return Promise.reject(error);
            });
    }

    private cancellationReasonList: CancellationReason[] = [];
    private getCancellationReason(): Observable<CancellationReason[]> {
        if (this.cancellationReasonList.length > 0) {
            return of(this.cancellationReasonList);
        }
        return this.apiModifyBookingService.getCancellationReasonList().pipe(
            map((res) => res.data),
            tap((cancellationReasons) => {
                this.cancellationReasonList = cancellationReasons;
            })
        );
    }

    private getEmail(): Promise<string | undefined> {
        const email = this.profileState.userProfile$.getValue()?.email;
        if (email) {
            return Promise.resolve(email);
        }
        return this.profileState.getProfile().then((profile) => {
            return profile?.email;
        });
    }
}
