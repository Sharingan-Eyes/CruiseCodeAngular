import { inject, Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';
import {
    AgentProfileState,
    ApiAgentService,
    ApiB2CPaymentService,
    ApiCheckoutService,
    ApiDiscountDetailsResponse,
    AuthService,
    B2CProfileState,
    Cart,
    CartState,
    CheckoutState,
    ContactInfo,
    CreditCardPatterns,
    ErrorDialogMessages,
    NewCart,
    PaymentInfo,
    ShippingInfo,
    SuccessDialogMessages,
    toUpdateBookingDetails,
    UIState,
    UserCreditCardDetails,
    UserState,
} from '@app/core';
import { CompleteBookingDetails } from '../../../core/models';
import {
    BehaviorSubject,
    catchError,
    filter,
    forkJoin,
    lastValueFrom,
    map,
    of,
    shareReplay,
    switchMap,
    take,
    tap,
} from 'rxjs';

type CheckoutStage = 'contact' | 'shipping' | 'payment';
const CheckoutStages: Record<CheckoutStage, number> = {
    contact: 0,
    shipping: 1,
    payment: 2,
};

@Injectable()
export class CheckoutService {
    apiCheckoutService = inject(ApiCheckoutService);
    authService = inject(AuthService);
    uiState = inject(UIState);
    userState = inject(UserState);
    cartState = inject(CartState);
    agentProfileState = inject(AgentProfileState);
    b2cProfileState = inject(B2CProfileState);
    checkoutState = inject(CheckoutState);
    apiB2CPaymentService = inject(ApiB2CPaymentService);
    apiAgentService = inject(ApiAgentService);
    checkoutStage: CheckoutStage = 'contact';
    checkoutStageIndex$ = new BehaviorSubject<number>(0);
    isAgent$ = this.authService.isAgent$;

    cartItems$ = this.cartState.cart$.pipe(
        map((cart) => {
            if (Object.values(cart.cartItems).length > 0) {
                return Object.values(cart.cartItems).reduce<(Cart | NewCart)[]>(
                    (acc, curr) => {
                        acc.push(curr);
                        return acc;
                    },
                    []
                );
            }
            return [];
        }),
        shareReplay()
    );
    discountCode$ = this.cartState.cart$.pipe(
        map((cart) => {
            return cart.config.discountCode || undefined;
        }),
        shareReplay()
    );

    estimatedSubTotal$ = this.cartState.cart$.pipe(
        map((cart) => {
            return Object.values(cart.cartItems).reduce<number>((acc, curr) => {
                acc +=
                    curr.adultPrice * curr.adults +
                    curr.childPrice * curr.children;
                return acc;
            }, 0);
        }),
        shareReplay()
    );
    discounts$ = this.cartState.cart$.pipe(
        map((cart) => {
            const cartItems = Object.values(cart.cartItems);
            if (
                cartItems.findIndex(
                    (item) =>
                        item.discountedBookingAmount &&
                        item.discountedBookingAmount >= 0
                ) >= 0
            ) {
                return cartItems.reduce<number>((acc, curr) => {
                    acc +=
                        (curr?.bookingAmount ?? 0) -
                        (curr?.discountedBookingAmount ?? 0);
                    return acc;
                }, 0);
            }
            return 0;
        }),
        shareReplay()
    );

    fees$ = this.cartState.cart$.pipe(
        map((cart) => {
            const cartItems = Object.values(cart.cartItems);
            return cartItems.reduce<number>((acc, curr) => {
                if (curr.discountedFee && curr.discountedFee >= 0) {
                    return (acc += curr.discountedFee);
                } else if (curr.fee && curr.fee >= 0) {
                    acc += curr.fee;
                }
                return acc;
            }, 0);
        }),
        shareReplay()
    );

    taxes$ = this.cartState.cart$.pipe(
        map((cart) => {
            const cartItems = Object.values(cart.cartItems);
            return cartItems.reduce<number>((acc, curr) => {
                if (curr.discountedTax && curr.discountedTax >= 0) {
                    return (acc += curr.discountedTax);
                } else if (curr.tax && curr.tax >= 0) {
                    acc += curr.tax;
                }
                return acc;
            }, 0);
        }),
        shareReplay()
    );
    estimatedTotal$ = this.cartState.cart$.pipe(
        map((cart) => {
            const cartItems = Object.values(cart.cartItems);
            return cartItems.reduce<number>((acc, curr) => {
                if (curr.discountedTotalCost && curr.discountedTotalCost >= 0) {
                    return (acc += curr.discountedTotalCost);
                } else if (curr.totalCost && curr.totalCost >= 0) {
                    acc += curr.totalCost;
                }
                return acc;
            }, 0);
        }),
        shareReplay()
    );

    discount: ApiDiscountDetailsResponse | undefined;

    contactInfo$ = new BehaviorSubject<ContactInfo>({
        firstName: '',
        lastName: '',
        email: '',
        emailConfirm: '',
        primaryPhoneNumber: '',
        secondaryPhoneNumber: '',
        requests: '',
    });

    paymentInfo$ = new BehaviorSubject<PaymentInfo>({
        cardHolderName: '',
        cardNumber: '',
        expDateMonth: '',
        expDateYear: '',
        cardCode: '',
    });

    shippingInfo$ = new BehaviorSubject<ShippingInfo>({
        shippingFirstName: '',
        shippingLastName: '',
        shippingAddress: '',
        shippingCity: '',
        shippingZipCode: '',
        country: 0,
        state: 0,
    });

    formIsValid: {
        contact: boolean;
        payment: boolean;
        shipping: boolean;
    } = {
        contact: false,
        payment: false,
        shipping: false,
    };

    checkoutForms: {
        contact: FormGroup | undefined;
        payment: FormGroup | undefined;
        shipping: FormGroup | undefined;
    } = {
        contact: undefined,
        payment: undefined,
        shipping: undefined,
    };

    setupDefaultForm() {
        if (this.authService.isLoggedIn()) {
            lastValueFrom(
                this.userState.user$.pipe(
                    filter((res) => !!res),
                    take(1)
                )
            ).then((res) => {
                if (res) {
                    this.shippingInfo$.next({
                        shippingFirstName:
                            ('firstName' in res && res.firstName) || '',
                        shippingLastName:
                            ('lastName' in res && res.lastName) || '',
                        shippingAddress: this.formatAddress(
                            'address' in res && res.address ? res.address : '',
                            'address2' in res && res.address2
                                ? res.address2
                                : ''
                        ),
                        shippingCity: ('city' in res && res.city) || '',
                        shippingZipCode:
                            ('zipcode' in res && res.zipcode) || '',
                        country:
                            ('countryId' in res && res.countryId
                                ? +res.countryId
                                : 0) || 0,
                        state:
                            ('stateId' in res && res.stateId
                                ? +res.stateId
                                : 0) || 0,
                    });
                    this.contactInfo$.next({
                        ...this.contactInfo$.getValue(),
                        firstName: ('firstName' in res && res.firstName) || '',
                        lastName: ('lastName' in res && res.lastName) || '',
                        email: ('email' in res && res.email) || '',
                        emailConfirm: ('email' in res && res.email) || '',
                        primaryPhoneNumber:
                            ('phoneNumber' in res && res.phoneNumber) || '',
                    });

                    this.getPrimaryPaymentInformation().then(
                        (primaryCardInformation) => {
                            if (primaryCardInformation) {
                                this.paymentInfo$.next({
                                    cardCode: '', // TODO: we're currently not getting this information back from the API
                                    cardHolderName:
                                        primaryCardInformation.cardHolderName,
                                    cardNumber:
                                        primaryCardInformation.cardNumber,
                                    expDateMonth:
                                        `0${primaryCardInformation.month.toString()}`.slice(
                                            -2
                                        ),
                                    expDateYear: primaryCardInformation.year
                                        .toString()
                                        .slice(-2),
                                });
                            }
                        }
                    );
                }
            });
        }
    }

    getPrimaryPaymentInformation(): Promise<UserCreditCardDetails | undefined> {
        return lastValueFrom(
            this.apiB2CPaymentService.getUserCreditCardList()
        ).then((res) => {
            if (res.success === false || res.data?.length === 0) {
                return Promise.resolve(undefined);
            }
            return lastValueFrom(
                this.apiB2CPaymentService.getUserCreditCardDetail(
                    res.data[0].id
                )
            ).then((cardDetailsRes) => {
                if (cardDetailsRes.success === false) {
                    return Promise.resolve(undefined);
                }
                return Promise.resolve(cardDetailsRes.data);
            });
        });
    }

    setupContactInfoForm(contactForm: FormGroup): void {
        this.checkoutForms.contact = contactForm;
    }

    updateContactInfo(contact: ContactInfo, isValid: boolean): void {
        this.contactInfo$.next(contact);
        this.formIsValid.contact = isValid;
    }

    setupPaymentInfoForm(paymentForm: FormGroup): void {
        this.checkoutForms.payment = paymentForm;
    }

    updatePaymentInfo(payment: PaymentInfo, isValid: boolean): void {
        this.paymentInfo$.next(payment);
        this.formIsValid.payment = isValid;
    }

    setupShippingInfoForm(shippingForm: FormGroup): void {
        this.checkoutForms.shipping = shippingForm;
    }

    updateShippingInfo(shipping: ShippingInfo, isValid: boolean): void {
        this.shippingInfo$.next(shipping);
        this.formIsValid.shipping = isValid;
    }

    setCheckoutStage(nextStage: CheckoutStage): void {
        this.checkoutStage = nextStage;
        this.checkoutStageIndex$.next(CheckoutStages[nextStage]);
    }

    setCheckoutStageByIndex(index: number): void {
        this.checkoutStage =
            <CheckoutStage>(
                Object.entries(CheckoutStages).find(
                    (stage) => stage[1] === index
                )?.[0]
            ) || 'contact';
        this.checkoutStageIndex$.next(index);
    }

    getBookingCharge() {
        return lastValueFrom(
            this.cartState.cart$.pipe(
                map(
                    (cart) =>
                        cart.cartItems && Object.keys(cart.cartItems)?.length
                ),
                filter((totalCartItem) => totalCartItem > 0),
                take(1)
            )
        ).then(() => {
            const cartState = this.cartState.cart$.getValue();
            const bookingDetails: CompleteBookingDetails = {
                reservationBookingId: '',
                bookingCart: Object.values(cartState.cartItems).map((item) => ({
                    bookingId: 0,
                    companyId: '',
                    shipCompanyId: null,
                    shipId: null,
                    tourId: 0,
                    bookingDate: item.bookingDate || '',
                    bookingTime: '',
                    tourInventoryId: item.tourInventoryId,
                    pickUpLocation: '',
                    adults: item.adults,
                    children: item.children,
                    infants: 0,
                    leadFirstName: '',
                    leadLastName: '',
                    addons: [],
                })),
                bookingFirstName: '',
                bookingLastName: '',
                email: '',
                agentsGuestEmail: '',
                primaryPhoneNumber: '',
                secondaryPhoneNumber: '',
                shippingFirstName: '',
                shippingLastName: '',
                bookingNotes: '',
                address: '',
                city: '',
                zipCode: '',
                countryId: 0,
                stateId: 0,
                giftCardPIN: '',
                giftCardCode: '',
                discountId: 0,
                createdBy: '',
                partnerId: 0,
                paymentType: '',
                chargeCreditCard: {
                    cardHolderName: '',
                    cardNumber: '',
                    cardCode: '',
                    expirationDate: '',
                },
            };

            const bookingChargeObservable = this.authService.isAgent()
                ? this.apiAgentService.getBookingChargeAmount(bookingDetails)
                : this.apiCheckoutService.getBookingChargeAmount(
                      bookingDetails
                  );

            return lastValueFrom(
                bookingChargeObservable.pipe(
                    tap((chargeDetails) => {
                        if (chargeDetails.success === false) {
                            throw new Error(chargeDetails.errors?.toString());
                        }
                        Object.values(cartState.cartItems).forEach(
                            (item, i) => {
                                const itemChargeDetail =
                                    chargeDetails.data?.[i];
                                if (itemChargeDetail) {
                                    this.cartState.updateItem({
                                        ...item,
                                        bookingAmount:
                                            itemChargeDetail.bookingAmount,
                                        tax: itemChargeDetail.tax || 0,
                                        fee: itemChargeDetail.fee || 0,
                                        totalCost:
                                            itemChargeDetail.totalCost || 0,
                                    });
                                }
                            }
                        );
                    })
                )
            );
        });
    }

    applyPromoCode(promoCode: string) {
        const cartItems = Object.values(
            this.cartState.cart$.getValue().cartItems
        );

        return lastValueFrom(
            forkJoin(
                cartItems.map((item) => {
                    return this.apiCheckoutService
                        .validateDiscount(
                            promoCode,
                            item.tourId,
                            item.companyId || ''
                        )
                        .pipe(
                            map((res) => {
                                if (res.success === false) {
                                    throw new Error(res.error);
                                }
                                return res.data;
                            }),
                            tap((res) => {
                                this.discount = res;
                            }),
                            switchMap((res) => {
                                const bookingDetails: CompleteBookingDetails = {
                                    reservationBookingId: '',
                                    bookingCart: [
                                        {
                                            bookingId: 0,
                                            companyId: '',
                                            shipCompanyId: null,
                                            shipId: null,
                                            tourId: 0,
                                            bookingDate: item.bookingDate || '',
                                            bookingTime: '',
                                            tourInventoryId:
                                                item.tourInventoryId,
                                            pickUpLocation: '',
                                            adults: item.adults,
                                            children: item.children,
                                            infants: 0,
                                            leadFirstName: '',
                                            leadLastName: '',
                                            addons: [],
                                        },
                                    ],
                                    bookingFirstName: '',
                                    bookingLastName: '',
                                    email: '',
                                    agentsGuestEmail: '',
                                    primaryPhoneNumber: '',
                                    secondaryPhoneNumber: '',
                                    shippingFirstName: '',
                                    shippingLastName: '',
                                    bookingNotes: '',
                                    address: '',
                                    city: '',
                                    zipCode: '',
                                    countryId: 0,
                                    stateId: 0,
                                    giftCardPIN: '',
                                    giftCardCode: '',
                                    discountId: res.discountID,
                                    createdBy: '',
                                    partnerId: 0,
                                    paymentType: '',
                                    chargeCreditCard: {
                                        cardHolderName: '',
                                        cardNumber: '',
                                        cardCode: '',
                                        expirationDate: '',
                                    },
                                };
                                return this.apiCheckoutService
                                    .getBookingChargeAmount(bookingDetails)
                                    .pipe(
                                        map((chargeRes) => {
                                            if (chargeRes.success === false) {
                                                throw new Error(
                                                    chargeRes.errors?.toString()
                                                );
                                            }
                                            return chargeRes.data?.[0];
                                        }),
                                        tap((chargeDetails) => {
                                            this.cartState.updateItem({
                                                ...item,
                                                discountedBookingAmount:
                                                    chargeDetails.bookingAmount, // discount included
                                                discountedTax:
                                                    chargeDetails.tax || 0,
                                                discountedFee:
                                                    chargeDetails.fee || 0,
                                                discountedTotalCost:
                                                    chargeDetails.totalCost ||
                                                    0,
                                            });
                                        }),
                                        map(() => {
                                            return {
                                                success: true,
                                            };
                                        })
                                    );
                            }),
                            catchError((err) => {
                                // TODO: don't shortcircuit the entire thing
                                // add some error handling checks
                                return of(err);
                            })
                        );
                })
            )
        ).then((res) => {
            // if atleast one discount is valid, go ahead and return a success
            if (res.filter((item) => item.success === true).length > 0) {
                this.cartState.addDiscountCode(promoCode);
                return true;
            }
            return Promise.reject(res);
        });
    }

    removeDiscount(): void {
        const cartItems = Object.values(
            this.cartState.cart$.getValue().cartItems
        );

        const requests = cartItems.map((item) => {
            const bookingDetails: CompleteBookingDetails = {
                reservationBookingId: '',
                bookingCart: [
                    {
                        bookingId: 0,
                        companyId: '',
                        shipCompanyId: null,
                        shipId: null,
                        tourId: 0,
                        bookingDate: item.bookingDate || '',
                        bookingTime: '',
                        tourInventoryId: item.tourInventoryId,
                        pickUpLocation: '',
                        adults: item.adults,
                        children: item.children,
                        infants: 0,
                        leadFirstName: '',
                        leadLastName: '',
                        addons: [],
                    },
                ],
                bookingFirstName: '',
                bookingLastName: '',
                email: '',
                agentsGuestEmail: '',
                primaryPhoneNumber: '',
                secondaryPhoneNumber: '',
                shippingFirstName: '',
                shippingLastName: '',
                bookingNotes: '',
                address: '',
                city: '',
                zipCode: '',
                countryId: 0,
                stateId: 0,
                giftCardPIN: '',
                giftCardCode: '',
                discountId: 0,
                createdBy: '',
                partnerId: 0,
                paymentType: '',
                chargeCreditCard: {
                    cardHolderName: '',
                    cardNumber: '',
                    cardCode: '',
                    expirationDate: '',
                },
            };
            return this.apiCheckoutService.getBookingChargeAmount(
                bookingDetails
            );
        });

        forkJoin(requests).subscribe((results) => {
            results.forEach((result, index) => {
                const item = cartItems[index];
                this.cartState.updateItem({
                    ...item,
                    discountedBookingAmount: 0,
                    discountedTax: 0,
                    discountedFee: 0,
                    discountedTotalCost: 0,
                });
            });
            this.discount = undefined;
            this.cartState.removeDiscountCode();
        });
    }

    book(): void {
        if (
            !this.checkoutForms.contact?.valid ||
            (!this.checkoutForms.payment?.value.invoiceLater &&
                !this.checkoutForms.payment?.valid) ||
            (this.checkoutForms.shipping && !this.formIsValid.shipping) // shipping is optional, so we can ignore it if user hasn't opened the form yet
        ) {
            let checkoutStage: CheckoutStage | null = null;

            if (!this.formIsValid.contact) {
                // check each field in contact form
                const contactForm = this.checkoutForms.contact;
                if (contactForm) {
                    Object.values(contactForm.controls).forEach((control) => {
                        control.markAsDirty();
                        control.markAsTouched();
                        control.updateValueAndValidity();
                    });
                }
                checkoutStage = 'contact';
            }

            if (!this.formIsValid.shipping) {
                // cheack each field in shipping form
                const shippingForm = this.checkoutForms.shipping;
                if (shippingForm) {
                    Object.values(shippingForm.controls).forEach((control) => {
                        control.markAsDirty();
                    });
                }
            }

            if (
                !this.checkoutForms.payment?.value.invoiceLater &&
                !this.formIsValid.payment
            ) {
                // cheack each field in payment form
                const paymentForm = this.checkoutForms.payment;
                if (paymentForm) {
                    Object.values(paymentForm.controls).forEach((control) => {
                        control.markAsDirty();
                    });
                }
                checkoutStage = 'payment';
            }

            if (checkoutStage !== null) {
                this.setCheckoutStage(checkoutStage);
            }
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.checkout.incompleteForm.title,
                description:
                    ErrorDialogMessages.public.checkout.incompleteForm
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.checkout.incompleteForm
                            .buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        this.checkoutState
            .book(
                toUpdateBookingDetails({
                    contactInfo: this.contactInfo$.getValue(),
                    shippingInfo: this.shippingInfo$.getValue() || {},
                    paymentInfo: this.checkoutForms.payment.getRawValue(),
                    invoiceLater:
                        this.checkoutForms.payment?.value.invoiceLater || false,

                    cartItems: Object.values(
                        this.cartState.cart$.getValue().cartItems
                    ).reduce<(Cart | NewCart)[]>((acc, curr) => {
                        acc.push(curr);
                        return acc;
                    }, []),
                    // this is only applicable for agents
                    // for other cases, we'll just default to 0
                    partnerId: this.agentProfileState.getPartnerId() || 0,
                    discount: this.discount,
                    userId: this.authService.getUserId() || '',
                    agentEmail: this.authService.isAgent()
                        ? this.agentProfileState.getAgentEmail() || ''
                        : '',
                    isInHouseAgent: this.authService.isInHouseAgent(),
                })
            )
            .then(() => {
                // clear discount so it doesn't leak to future checkout sessions
                this.discount = undefined;

                if (this.authService.isLoggedIn()) {
                    if (this.checkoutForms.payment?.value.saveCardInformation) {
                        const cardInfo =
                            this.checkoutForms.payment.getRawValue();

                        // no need to check for duplicates - if a duplicate exist
                        // the API will error out with the following error
                        // "Duplicate Payment Profile"
                        lastValueFrom(
                            this.apiB2CPaymentService.saveUserCreditCardDetail({
                                cardAlliasName: `${
                                    cardInfo.cardHolderName || ''
                                } - ${
                                    cardInfo.cardNumber !== null
                                        ? this.detectCardType(
                                              cardInfo.cardNumber
                                          )
                                        : ''
                                }`,
                                cardCode: cardInfo.cardCode,
                                cardHolderName: cardInfo.cardHolderName,
                                cardNumber: cardInfo.cardNumber,
                                cardType:
                                    cardInfo.cardNumber != null
                                        ? this.detectCardType(
                                              cardInfo.cardNumber
                                          )
                                        : '', // ie "Visa" or " Mastercard",
                                id: 0,
                                expirationDate:
                                    `${cardInfo.expDateMonth
                                        ?.toString()
                                        .padStart(2, '0')}/${
                                        cardInfo.expDateYear
                                    }` || '',
                                month: +cardInfo.expDateMonth,
                                year: +`20${cardInfo.expDateYear}`.slice(-4),
                            })
                        ).catch(() => {
                            // don't bubble this up, fail silently
                            // the user can add the credit card information
                            // later in the payments tab
                        });
                    }

                    this.checkoutState.navigateToBookingConfirmation();
                } else {
                    const contactInfo = this.contactInfo$.getValue();
                    if (contactInfo.email) {
                        lastValueFrom(
                            this.checkoutState.checkIfUserExists(
                                contactInfo.email
                            )
                        ).then((userExists) => {
                            if (userExists) {
                                this.uiState.openSuccessDialog({
                                    title: SuccessDialogMessages.public.checkout
                                        .bookingConfirmed.title,
                                    description:
                                        SuccessDialogMessages.public.checkout
                                            .bookingConfirmed.description,
                                    buttons: [
                                        {
                                            text: SuccessDialogMessages.public
                                                .checkout.bookingConfirmed
                                                .buttons.login,
                                            onClick: () => {
                                                this.authService.loginWithRedirect(
                                                    {
                                                        ...this.authService
                                                            .checkoutRedirectRequest,
                                                        loginHint:
                                                            contactInfo.email ||
                                                            '',
                                                    },
                                                    this.checkoutState.getBookingConfirmationRoute()
                                                );
                                            },
                                        },
                                        {
                                            text: SuccessDialogMessages.public
                                                .checkout.bookingConfirmed
                                                .buttons.viewBooking,
                                            isPrimary: true,
                                            onClick: () => {
                                                this.checkoutState.navigateToBookingConfirmation();
                                            },
                                        },
                                    ],
                                });
                            } else {
                                this.uiState.openRetrieveTicketModal();
                            }
                        });
                    } else {
                        this.uiState.openRetrieveTicketModal();
                    }
                }
            })
            .catch((err) => {
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.public.checkout.saveBookingError
                        .title,
                    description:
                        ErrorDialogMessages.public.checkout.saveBookingError
                            .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.public.checkout
                                .saveBookingError.buttons.close,
                            onClick: () => {},
                        },
                    ],
                });
            });
    }

    retrieveTicket(password: string): Promise<void> {
        const contactInfo = this.contactInfo$.getValue();
        const email = contactInfo.email;
        const firstName = contactInfo.firstName;
        const lastName = contactInfo.lastName;
        const phoneNumber = contactInfo.primaryPhoneNumber;
        if (!firstName || !lastName || !email || !password || !phoneNumber) {
            return Promise.reject('missing name, email or password');
        }
        return this.checkoutState
            .retrieveTicket({
                firstName: firstName,
                lastName: lastName,
                email: email,
                password: password,
                phoneNumber: phoneNumber,
            })
            .then(() => {
                return this.checkoutState.navigateToBookingConfirmation();
            });
    }

    private formatAddress(address1 = '', address2 = ''): string {
        if (address1 && address2) {
            return `${address1}, ${address2}`;
        } else if (address1) {
            return address1;
        } else if (address2) {
            return address2;
        } else {
            return '';
        }
    }

    private detectCardType(cardNumber: string): string {
        for (const cardType in CreditCardPatterns) {
            if (CreditCardPatterns[cardType].test(cardNumber)) {
                return `${cardType[0].toUpperCase()}${cardType.slice(1)}`;
            }
        }
        return 'Unknown';
    }
}
