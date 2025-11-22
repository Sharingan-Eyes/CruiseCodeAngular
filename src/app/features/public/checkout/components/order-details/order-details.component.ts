import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { DividerModule } from 'primeng/divider';
import { DialogModule } from 'primeng/dialog';
import { FormsModule } from '@angular/forms';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { TimeFormatPipe } from '@app/shared';
import { CartItemComponent } from '../cart-item/cart-item.component';
import { ButtonModule } from 'primeng/button';
import { CheckoutService } from '../../checkout.service';
import { DiscountComponent } from '../discount/discount.component';
import { combineLatest, map } from 'rxjs';
import { TooltipModule } from 'primeng/tooltip';

@Component({
    standalone: true,
    selector: 'app-order-details',
    templateUrl: './order-details.component.html',
    styleUrls: ['./order-details.component.scss'],
    imports: [
        DividerModule,
        CommonModule,
        RouterModule,
        FormsModule,
        TimeFormatPipe,
        DialogModule,
        ButtonModule,
        TooltipModule,
        CartItemComponent,
        DiscountComponent,
    ],
    providers: [CurrencyPipe],
})
export class OrderDetailsComponent {
    currencyPipe = inject(CurrencyPipe);
    checkoutService = inject(CheckoutService);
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
        this.checkoutService.book();
    }

    removeDiscount(): void {
        this.checkoutService.removeDiscount();
    }
}
