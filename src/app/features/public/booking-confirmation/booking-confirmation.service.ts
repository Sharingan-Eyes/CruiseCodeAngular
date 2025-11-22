import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
    ApiCartService,
    ApiTourInventoryService,
    BookingDetails,
    ErrorDialogMessages,
    UIState,
} from '@app/core';
import { BehaviorSubject, lastValueFrom, map } from 'rxjs';

interface Bookings extends BookingDetails {
    shoppingCartImagePath?: string;
    tourInventoryTime?: string;
}

@Injectable()
export class BookingConfirmationService {
    tourInventoryService = inject(ApiTourInventoryService);
    cartService = inject(ApiCartService);
    uiState = inject(UIState);
    router = inject(Router);

    bookings$ = new BehaviorSubject<Bookings[]>([]);
    bookingEmail$ = new BehaviorSubject<string | undefined>(undefined);

    getBookingDetails(bookingId: string): Promise<void> {
        this.uiState.showLoadingIndicator();
        this._clearBookingsState();
        return lastValueFrom(this.tourInventoryService.getBooking(bookingId))
            .then((res) => {
                if (res.success === true && res.data) {
                    return Promise.resolve(res.data);
                }
                return Promise.reject('failed to load booking');
            })
            .then((bookingDetails) => {
                if (bookingDetails && bookingDetails.length > 0) {
                    const bookingEmail = bookingDetails[0].bookingEmail;
                    if (bookingEmail) {
                        this.bookingEmail$.next(bookingEmail);
                    } else {
                        this.bookingEmail$.next(undefined);
                    }
                    bookingDetails.forEach((booking) => {
                        lastValueFrom(
                            this.tourInventoryService
                                .getTourDetail(booking.tourInventoryID, true)
                                .pipe(map((res) => res.data))
                        ).then((tourDetails) => {
                            if (tourDetails) {
                                this._updateBookingsState({
                                    ...booking,
                                    shoppingCartImagePath:
                                        tourDetails.shoppingCartImagePath,
                                    tourInventoryTime:
                                        tourDetails.tourInventoryTime,
                                });
                            } else {
                                this._updateBookingsState(booking);
                            }
                            this.uiState.hideLoadingIndicator();
                        });
                    });
                }
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.public.bookingConfirmation
                              .bookingNotFound.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.public.bookingConfirmation
                                  .bookingNotFound.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.public.bookingConfirmation
                                .bookingNotFound.buttons.close,
                            isPrimary: true,
                            onClick: () => {},
                        },
                    ],
                    onClose: () => {
                        this.router.navigate(['/']);
                    },
                });
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            });
    }

    private _updateBookingsState(booking: Bookings): void {
        this.bookings$.next([...this.bookings$.getValue(), booking]);
    }

    private _clearBookingsState(): void {
        this.bookings$.next([]);
        this.bookingEmail$.next(undefined);
    }

    resendEmail(bookingId: string): Promise<{ message: string }> {
        return lastValueFrom(this.cartService.resendEmail(bookingId)).then(
            (res) => {
                if (!res.Success) {
                    throw res.error || 'Failed to resend email';
                }
                return {
                    message: res.data || '',
                };
            }
        );
    }
}
