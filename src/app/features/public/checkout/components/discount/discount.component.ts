import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { CheckoutService } from '../../checkout.service';
import { animate, style, transition, trigger } from '@angular/animations';
import { CartState } from '@app/core';
import { map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-discount',
    templateUrl: './discount.component.html',
    styleUrls: ['./discount.component.scss'],
    animations: [
        trigger('fade', [
            transition(':enter', [
                style({ opacity: 0 }),
                animate('300ms', style({ opacity: 1 })),
            ]),
            transition(':leave', [animate('150ms', style({ opacity: 0 }))]),
        ]),
    ],
    imports: [CommonModule, FormsModule, ButtonModule],
})
export class DiscountComponent {
    checkoutService = inject(CheckoutService);
    cartState = inject(CartState);
    discountCodeApplied$ = this.cartState.cart$.pipe(
        map((cart) => cart.config.discountCode)
    );
    displayTextField = false;
    promoCode = '';
    status: 'idle' | 'loading' | 'success' | 'error' = 'idle';

    onSubmit(): void {
        this.status = 'loading';
        this.checkoutService
            .applyPromoCode(this.promoCode)
            .then(() => {
                this.promoCode = '';
                this.status = 'success';
            })
            .catch(() => {
                this.status = 'error';
            });
    }
}
