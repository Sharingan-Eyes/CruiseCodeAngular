import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { forkJoin, from, map, of, switchMap } from 'rxjs';
import {
    AuthService,
    CartState,
    Cart,
    NewCart,
    UIState,
    ErrorDialogMessages,
    MetaService,
    SearchCruiseState,
} from '@app/core';
import { CommonModule } from '@angular/common';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { TimeFormatPipe, CreditCardIconsComponent } from '@app/shared';
import { DividerModule } from 'primeng/divider';
import {
    CartItemComponent,
    RemoveConfirmationComponent,
    UpdateBookingTimeComponent,
} from './components';
import { CartService } from './cart.service';
@Component({
    standalone: true,
    selector: 'app-cart',
    templateUrl: './cart.component.html',
    styleUrls: ['./cart.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        InputNumberModule,
        DialogModule,
        ButtonModule,
        RippleModule,
        TimeFormatPipe,
        CreditCardIconsComponent,
        DividerModule,
        CartItemComponent,
        RemoveConfirmationComponent,
        UpdateBookingTimeComponent,
    ],
    providers: [CartService],
})
export class CartComponent {
    router = inject(Router);
    uiState = inject(UIState);
    cartState = inject(CartState);
    searchCruiseState = inject(SearchCruiseState);
    metaService = inject(MetaService);
    authService = inject(AuthService);
    cartService = inject(CartService);

    cartData$ = this.cartState.cart$.pipe(
        switchMap((cart) => {
            if (Object.values(cart.cartItems).length > 0) {
                this.metaService.updateTitle(
                    `Shopping Cart | ${
                        Object.values(cart.cartItems).length
                    } Cart Items`
                );
                return forkJoin(
                    Object.values(cart.cartItems)
                        .reduce<(Cart | (NewCart & { shipName: string }))[]>(
                            (acc, curr) => {
                                acc.push({ ...curr, shipName: '' });
                                return acc;
                            },
                            []
                        )
                        .map((cartItem) => {
                            if (cartItem.shipCompanyId && cartItem.shipId) {
                                return from(
                                    this.searchCruiseState
                                        .getShipName(
                                            cartItem.shipCompanyId,
                                            cartItem.shipId
                                        )
                                        .then((shipName) => {
                                            return {
                                                ...cartItem,
                                                shipName: shipName,
                                            };
                                        })
                                );
                            }
                            return Promise.resolve(cartItem);
                        })
                );
            }
            return of([]);
        })
    );

    estimatedTotal$ = this.cartState.cart$.pipe(
        map((cart) => {
            return Object.values(cart.cartItems).reduce<number>((acc, curr) => {
                acc +=
                    curr.adultPrice * curr.adults +
                    curr.childPrice * curr.children;
                return acc;
            }, 0);
        })
    );

    ngOnInit(): void {
        this.cartService.resetCartItemForms();
    }

    update(updatedCart: Cart | NewCart): void {
        this.cartState.updateItem(updatedCart);
    }

    openRemoveCartItemConfirmationDialog(cart: Cart | NewCart): void {
        this.uiState.openRemoveFromCartConfirmationModal({
            cartItem: cart,
        });
    }

    openUpdateBookingTimeDialog(cart: Cart | NewCart): void {
        this.uiState.openUpdateBookingTimeModal({
            cartItem: cart,
        });
    }

    home(): void {
        this.router.navigate(['/']);
    }

    checkout(): void {
        const missingInformation = this.cartMissingInformation();
        this.cartService.validateCartItemForms();
        if (missingInformation.participantsExceedSeatsAvailable) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.cart
                    .participantsExceedSeatsAvailable.title,
                description:
                    ErrorDialogMessages.public.cart
                        .participantsExceedSeatsAvailable.description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.cart
                            .participantsExceedSeatsAvailable.buttons
                            .backToCart,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        if (missingInformation.invalidLeadInformation) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.cart.incompleteLeadTraveler
                    .title,
                description:
                    ErrorDialogMessages.public.cart.incompleteLeadTraveler
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.cart
                            .incompleteLeadTraveler.buttons.backToCart,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        if (missingInformation.invalidParticipantInformation) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.cart.invalidParticipants
                    .title,
                description:
                    ErrorDialogMessages.public.cart.invalidParticipants
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.cart
                            .invalidParticipants.buttons.backToCart,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        this.cartService.resetCartItemForms();
        this.router.navigate(['/checkout']);
    }

    cartTrackBy(_index: number, item: Cart | NewCart): number {
        return item.cartTourServicesId || item.tourInventoryId;
    }

    private cartMissingInformation(): {
        invalidLeadInformation: boolean;
        invalidParticipantInformation: boolean;
        participantsExceedSeatsAvailable: boolean;
    } {
        const cart = this.cartState.cart$.getValue();
        return {
            // required field
            invalidLeadInformation: !Object.values(cart.cartItems).every(
                (cartItem) => {
                    return !!cartItem.leadFirstName && !!cartItem.leadLastName;
                }
            ),
            // should have atleast 1 participant
            invalidParticipantInformation: !Object.values(cart.cartItems).every(
                (cartItem) => {
                    return cartItem.adults + cartItem.children !== 0;
                }
            ),
            participantsExceedSeatsAvailable: !Object.values(
                cart.cartItems
            ).every((cartItem) => {
                return (
                    cartItem.adults + cartItem.children <=
                    (cartItem.availableSeats ?? 0)
                );
            }),
        };
    }
}
