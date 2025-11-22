import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DividerModule } from 'primeng/divider';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';

import {
    Subject,
    combineLatest,
    distinctUntilChanged,
    filter,
    map,
    takeUntil,
    tap,
} from 'rxjs';
import { UIState } from '@app/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TimeFormatPipe } from '@app/shared';
import { CartItemComponent } from '../../cart-item/cart-item.component';
import { ButtonModule } from 'primeng/button';
import { CheckoutService } from '../../../checkout.service';
import { DiscountComponent } from '../../discount/discount.component';
import { TooltipModule } from 'primeng/tooltip';

@Component({
    standalone: true,
    selector: 'app-order-details-mobile',
    templateUrl: './order-details-mobile.component.html',
    styleUrls: ['./order-details-mobile.component.scss'],
    imports: [
        DividerModule,
        CommonModule,
        TimeFormatPipe,
        DialogModule,
        FormsModule,
        ButtonModule,
        RouterModule,
        CartItemComponent,
        DiscountComponent,
        TooltipModule,
    ],
    providers: [CurrencyPipe],
})
export class OrderDetailsMobileComponent {
    currencyPipe = inject(CurrencyPipe);
    checkoutService = inject(CheckoutService);
    uiState = inject(UIState);
    orderDetails$ = this.uiState.modals$.pipe(
        map((modals) => modals.orderDetails),
        distinctUntilChanged()
    );
    isOpen = false;
    private destroyed$ = new Subject<void>();

    cartItems$ = this.checkoutService.cartItems$;
    estimatedTotal$ = this.checkoutService.estimatedTotal$;
    discountCode$ = this.checkoutService.discountCode$;
    discounts$ = this.checkoutService.discounts$;
    fees$ = this.checkoutService.fees$;
    taxes$ = this.checkoutService.taxes$;
    feesAndTaxes$ = combineLatest([this.fees$, this.taxes$]).pipe(
        map(([fees, taxes]) => (fees || 0) + (taxes || 0))
    );
    costBreakDown$ = combineLatest([this.fees$, this.taxes$]).pipe(
        map(([fees, taxes]) => {
            const feesString = this.currencyPipe.transform(fees || 0, 'USD');
            const taxesString = this.currencyPipe.transform(taxes || 0, 'USD');
            return `Fees: ${feesString}\nTaxes: ${taxesString}`;
        })
    );

    book(): void {
        this.close();
        this.checkoutService.book();
    }

    removeDiscount(): void {
        this.checkoutService.removeDiscount();
    }

    ngOnInit(): void {
        this.orderDetails$
            .pipe(
                takeUntil(this.destroyed$),
                tap((modal) => {
                    this.isOpen = modal.isOpen;
                }),
                filter((modal) => modal.isOpen)
            )
            .subscribe();
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    close(): void {
        this.uiState.closeOrderDetailsModal();
    }
}
