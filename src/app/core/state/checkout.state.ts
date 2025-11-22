import { Injectable, inject } from '@angular/core';
import { UIState } from './ui.state';
import { UpdateBookingDetails, toUpdateAspNetUser } from '../models';
import {
    ApiAgentService,
    ApiB2CService,
    ApiCheckoutService,
    AuthService,
} from '../services';
import { Observable, lastValueFrom, map, switchMap, throwError } from 'rxjs';
import { Router } from '@angular/router';
import { CartState } from './cart.state';
import { ErrorDialogMessages } from '@app/core';

@Injectable({
    providedIn: 'root',
})
export class CheckoutState {
    router = inject(Router);
    uiState = inject(UIState);
    cartState = inject(CartState);
    apiCheckoutService = inject(ApiCheckoutService);
    apiAgentService = inject(ApiAgentService);
    authService = inject(AuthService);
    apiB2cService = inject(ApiB2CService);
    reservationBookingId: string | undefined = undefined;

    book(bookingInfo: UpdateBookingDetails): Promise<void> {
        this.uiState.showLoadingIndicator();
        return Promise.resolve()
            .then(() => {
                return this.authService.isAgent();
            })
            .then((isAgent) => {
                if (isAgent) {
                    return lastValueFrom(
                        this.apiAgentService.saveBooking(bookingInfo).pipe(
                            map((res) => {
                                if (res.success === true) {
                                    return res.data;
                                }
                                throw res.error;
                            })
                        )
                    );
                } else {
                    return lastValueFrom(
                        this.apiCheckoutService.saveBooking(bookingInfo).pipe(
                            map((res) => {
                                if (res.success === true) {
                                    return res.data;
                                }
                                throw res.error;
                            })
                        )
                    );
                }
            })
            .then((res) => {
                if (!res || !res.reservationBookingId) {
                    throw 'No reservationBookingId returned';
                }
                this.reservationBookingId = res.reservationBookingId;
                this.cartState.clearCart();
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            })
            .catch((err) => {
                this.uiState.hideLoadingIndicator();
                throw err;
            });
    }

    retrieveTicket(user: {
        firstName: string;
        lastName: string;
        email: string;
        password: string;
        phoneNumber: string;
    }): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.checkIfUserExists(user.email).pipe(
                switchMap((userExists) => {
                    if (userExists) {
                        return this.authService.loginWithRedirect(
                            this.authService.checkoutRedirectRequest
                        );
                    } else {
                        return this.apiB2cService
                            .createB2CUser({
                                id: '',
                                userName: '',
                                email: user.email,
                                password: user.password,
                                firstName: user.firstName,
                                lastName: user.lastName,
                                secondaryEmail: '',
                                stateName: '',
                                countryName: '',
                                phoneNumber: user.phoneNumber,
                                isActive: true,
                            })
                            .pipe(
                                switchMap((res) => {
                                    if (res.success === true) {
                                        return lastValueFrom(
                                            this.apiB2cService.signInROPCFirstTimeCheckout(
                                                user.email,
                                                user.password
                                            )
                                        );
                                    }
                                    return throwError(
                                        () =>
                                            new Error(
                                                'Unable to create account'
                                            )
                                    );
                                })
                            );
                    }
                })
            )
        )
            .then(() => {
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.public.checkout.retrieveTicketFail
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.public.checkout
                                  .retrieveTicketFail.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.public.checkout
                                .retrieveTicketFail.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.hideLoadingIndicator();
                throw error;
            });
    }

    navigateToBookingConfirmation(): Promise<void> {
        if (this.reservationBookingId) {
            return this.router
                .navigate(['/confirmation', this.reservationBookingId])
                .then(() => {
                    return Promise.resolve();
                });
        }
        return Promise.reject('missing reservation booking Id');
    }

    getBookingConfirmationRoute(): string {
        if (this.reservationBookingId) {
            return `/confirmation/${this.reservationBookingId}`;
        }
        return '/';
    }

    checkIfUserExists(email: string): Observable<boolean> {
        return this.apiB2cService.checkIfB2CUserExists(email).pipe(
            map((res) => {
                return res.data;
            })
        );
    }
}
