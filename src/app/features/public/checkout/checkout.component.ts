import { Component, inject } from '@angular/core';
import { CheckoutService } from './checkout.service';
import { CartState, ErrorDialogMessages, UIState } from '@app/core';
import { Router, RouterModule } from '@angular/router';
import {
    RetrieveTicketComponent,
    CheckoutFormComponent,
    OrderDetailsComponent,
    OrderDetailsMobileComponent,
} from './components';
import { CommonModule } from '@angular/common';
import { filter, first } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-checkout',
    templateUrl: './checkout.component.html',
    styleUrls: ['./checkout.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        CheckoutFormComponent,
        OrderDetailsComponent,
        RetrieveTicketComponent,
        OrderDetailsMobileComponent,
    ],
    providers: [CheckoutService],
})
export class CheckoutComponent {
    cartState = inject(CartState);
    uiState = inject(UIState);
    router = inject(Router);
    checkoutService = inject(CheckoutService);

    estimatedTotal$ = this.checkoutService.estimatedTotal$;

    ngOnInit(): void {
        const missingInformation = this.cartMissingInformation();
        if (missingInformation.cartIsEmpty) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.checkout.cartIsEmpty.title,
                description:
                    ErrorDialogMessages.public.checkout.cartIsEmpty.description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.checkout.cartIsEmpty
                            .buttons.backToShopping,
                        onClick: () => {
                            this.router.navigate(['/']);
                        },
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        if (missingInformation.invalidLeadInformation) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.checkout
                    .incompleteLeadTraveler.title,
                description:
                    ErrorDialogMessages.public.checkout.incompleteLeadTraveler
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.checkout
                            .incompleteLeadTraveler.buttons.backToCart,
                        onClick: () => {
                            this.router.navigate(['/cart']);
                        },
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        if (missingInformation.invalidParticipantInformation) {
            this.uiState.openConfirmationDialog({
                title: ErrorDialogMessages.public.checkout.invalidParticipants
                    .title,
                description:
                    ErrorDialogMessages.public.checkout.invalidParticipants
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.checkout
                            .invalidParticipants.buttons.backToCart,
                        onClick: () => {
                            this.router.navigate(['/cart']);
                        },
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
    }

    ngAfterViewInit(): void {
        this.checkoutService.getBookingCharge();
        this.checkoutService.discountCode$
            .pipe(
                filter((discountCode) => !!discountCode),
                first()
            )
            .subscribe((discountCode) => {
                if (discountCode) {
                    this.checkoutService.applyPromoCode(discountCode);
                }
            });
    }

    ngOnDestroy(): void {
        this.uiState.closeOrderDetailsModal();
    }

    openOrderDetails(): void {
        this.uiState.openOrderDetailsModal();
    }

    private cartMissingInformation(): {
        invalidLeadInformation: boolean;
        invalidParticipantInformation: boolean;
        cartIsEmpty: boolean;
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
                    return cartItem.adults > 0 || cartItem.children > 0;
                }
            ),
            // cart shouldn't be empty
            cartIsEmpty:
                !Object.values(cart) || Object.values(cart).length === 0,
        };
    }
}
