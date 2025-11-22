import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, lastValueFrom } from 'rxjs';
import { ApiB2CPaymentService, ApiB2CService } from '../../services';
import { UIState } from '../ui.state';
import {
    PaymentInfo,
    SavedPaymentInfo,
    UserCreditCardDetails,
} from '../../models';
import {
    CreditCardPatterns,
    ErrorDialogMessages,
    SuccessDialogMessages,
} from '@app/core';
import { Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class B2CPaymentState {
    apiB2CService = inject(ApiB2CService);
    apiPaymentService = inject(ApiB2CPaymentService);
    uiState = inject(UIState);
    router = inject(Router);

    paymentDetails$ = new BehaviorSubject<UserCreditCardDetails | undefined>(
        undefined
    );

    payments$ = new BehaviorSubject<UserCreditCardDetails[]>([]);

    getPayments(): Promise<UserCreditCardDetails[]> {
        return lastValueFrom(this.apiPaymentService.getUserCreditCardList())
            .then((res) => {
                // TODO: payments$ type needs to match what is being returned
                // need to unhide the line below
                this.payments$.next(res.data);
                return Promise.resolve(res.data);
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.b2c.payments.getPaymentMethodError
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.b2c.payments
                                  .getPaymentMethodError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.payments
                                .getPaymentMethodError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });

                // TODO: display an error popup
                return Promise.reject(error);
            });
    }

    updatePayment(paymentInfo: SavedPaymentInfo): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiPaymentService.saveUserCreditCardDetail({
                id: +paymentInfo.id,
                cardAlliasName: `${paymentInfo.cardHolderName || ''} - ${
                    paymentInfo.cardNumber !== null
                        ? this.detectCardType(paymentInfo.cardNumber)
                        : ''
                }`,
                cardHolderName: paymentInfo.cardHolderName || '',
                cardNumber: paymentInfo.cardNumber || '',
                cardCode: paymentInfo.cardCode || '',
                cardType:
                    paymentInfo.cardNumber !== null
                        ? this.detectCardType(paymentInfo.cardNumber)
                        : '', // ie "Visa" or " Mastercard"
                year: paymentInfo.expDateYear
                    ? Number(paymentInfo.expDateMonth) > 2022
                        ? Number(paymentInfo.expDateYear)
                        : Number(paymentInfo.expDateYear) + 2000
                    : Number(paymentInfo.expDateYear),
                month: paymentInfo.expDateMonth ? +paymentInfo.expDateMonth : 0,
                expirationDate: `${
                    paymentInfo.expDateMonth ? +paymentInfo.expDateMonth : 0
                }/${paymentInfo.expDateYear ? +paymentInfo.expDateYear : 0}`,
            })
        )
            .then((res) => {
                if (res.success === false) {
                    if (typeof res.errors === 'string') {
                        throw new Error(res.errors);
                    } else {
                        throw new Error(res.errors?.join('. '));
                    }
                }
                return this.getPayments();
            })
            .then(() => {
                this.uiState.hideLoadingIndicator();
                this.uiState.openSuccessDialog({
                    title: SuccessDialogMessages.b2c.payments
                        .editPaymentMethodSuccess.title,
                    description:
                        SuccessDialogMessages.b2c.payments
                            .editPaymentMethodSuccess.description,
                    buttons: [
                        {
                            text: SuccessDialogMessages.b2c.payments
                                .editPaymentMethodSuccess.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                this.router.navigate(['/user/payment']);
                            },
                        },
                    ],
                });
                return Promise.resolve();
            })
            .catch((error) => {
                const errorMessage = error.errors[0]
                    ? error.errors[0]
                    : ErrorDialogMessages.b2c.payments.editPaymentMethodError
                          .description;
                this.uiState.hideLoadingIndicator();

                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.b2c.payments
                              .editPaymentMethodError.title,
                    description: errorMessage,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.payments
                                .editPaymentMethodError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
            });
    }

    addNewPayment(paymentInfo: PaymentInfo): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiPaymentService.saveUserCreditCardDetail({
                id: 0,
                cardAlliasName: `${paymentInfo.cardHolderName || ''} - ${
                    paymentInfo.cardNumber !== null
                        ? this.detectCardType(paymentInfo.cardNumber)
                        : ''
                }`,
                cardHolderName: paymentInfo.cardHolderName || '',
                cardNumber: paymentInfo.cardNumber || '',
                cardCode: paymentInfo.cardCode || '',
                cardType:
                    paymentInfo.cardNumber !== null
                        ? this.detectCardType(paymentInfo.cardNumber)
                        : '', // ie "Visa" or " Mastercard"
                year: paymentInfo.expDateYear
                    ? Number(paymentInfo.expDateMonth) > 2022
                        ? Number(paymentInfo.expDateYear)
                        : Number(paymentInfo.expDateYear) + 2000
                    : Number(paymentInfo.expDateYear),
                month: paymentInfo.expDateMonth ? +paymentInfo.expDateMonth : 0,
                expirationDate: `${
                    paymentInfo.expDateMonth ? +paymentInfo.expDateMonth : 0
                }/${paymentInfo.expDateYear ? +paymentInfo.expDateYear : 0}`,
            })
        )
            .then((res) => {
                if (res.success === false) {
                    if (typeof res.errors === 'string') {
                        throw new Error(res.errors);
                    } else {
                        throw new Error(res.errors?.join('. '));
                    }
                }
                return this.getPayments();
            })
            .then(() => {
                this.uiState.hideLoadingIndicator();
                this.uiState.openSuccessDialog({
                    title: SuccessDialogMessages.b2c.payments
                        .addNewPaymentMethodSuccess.title,
                    description:
                        SuccessDialogMessages.b2c.payments
                            .addNewPaymentMethodSuccess.description,
                    buttons: [
                        {
                            text: SuccessDialogMessages.b2c.payments
                                .addNewPaymentMethodSuccess.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                this.router.navigate(['/user/payment']);
                            },
                        },
                    ],
                });
                return Promise.resolve();
            })
            .catch((error) => {
                const errorMessage = error.errors[0]
                    ? error.errors[0]
                    : ErrorDialogMessages.b2c.payments.addNewPaymentMethodError
                          .description;
                this.uiState.hideLoadingIndicator();
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.b2c.payments
                              .addNewPaymentMethodError.title,
                    description: errorMessage,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.payments
                                .addNewPaymentMethodError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
            });
    }

    deletePayment(id: number): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiPaymentService.deleteUserCreditCardDetail(id)
        )
            .then((res) => {
                if (res.success === false) {
                    throw new Error(res.error);
                }
                return this.getPayments();
            })
            .then(() => {
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.hideLoadingIndicator();
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.b2c.payments
                              .deletePaymentMethodError.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.b2c.payments
                                  .deletePaymentMethodError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.payments
                                .deletePaymentMethodError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
            });
    }

    setPrimaryPaymentMethod(id: string): Promise<void> {
        // TODO: API pending
        return Promise.resolve()
            .then(() => {
                return this.getPayments();
            })
            .then(() => {
                return Promise.resolve();
            });
    }

    loadPaymentDetails(id: number): Promise<void> {
        // clear out payment details
        this.paymentDetails$.next(undefined);
        this.uiState.showLoadingIndicator();
        return lastValueFrom(this.apiPaymentService.getUserCreditCardDetail(id))
            .then((res) => {
                this.uiState.hideLoadingIndicator();
                this.paymentDetails$.next(res.data);
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.hideLoadingIndicator();

                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.b2c.payments.paymentMethodError
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.b2c.payments
                                  .paymentMethodError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.payments
                                .paymentMethodError.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    detectCardType(cardNumber: string): string {
        for (const cardType in CreditCardPatterns) {
            if (CreditCardPatterns[cardType].test(cardNumber)) {
                return `${cardType[0].toUpperCase()}${cardType.slice(1)}`;
            }
        }
        return 'Unknown';
    }
}
