import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AccordionModule } from 'primeng/accordion';
import { DropdownModule } from 'primeng/dropdown';
import { map } from 'rxjs';
import { ContactFormComponent } from './contact-form/contact-form.component';
import { PaymentFormComponent } from './payment-form/payment-form.component';
import { ShippingFormComponent } from './shipping-form/shipping-form.component';
import { CheckoutService } from '../../checkout.service';
import { UserState, AuthService } from '@app/core';
import { CreditCardIconsComponent } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-checkout-form',
    templateUrl: './checkout-form.component.html',
    styleUrls: ['./checkout-form.component.scss'],
    imports: [
        FormsModule,
        ReactiveFormsModule,
        AccordionModule,
        CreditCardIconsComponent,
        CommonModule,
        DropdownModule,
        ShippingFormComponent,
        PaymentFormComponent,
        ContactFormComponent,
    ],
})
export class CheckoutFormComponent {
    authService = inject(AuthService);
    userState = inject(UserState);
    checkoutService = inject(CheckoutService);

    activeIndex$ = this.checkoutService.checkoutStageIndex$;
    isLoggedIn$ = this.userState.user$.pipe(map((user) => user != null));
    isAgent$ = this.authService.isAgent$.pipe(map((user) => user != null));
    allowInvoice$ = this.userState.user$.pipe(
        map(
            (user) =>
                user && 'allowInvoice' in user && user.allowInvoice === true
        ) // or user.allowUserInvoice (not sure which one to use)
    );

    ngOnInit(): void {
        this.checkoutService.setupDefaultForm();
    }

    tabIndexChange(tabIndex: number): void {
        this.checkoutService.setCheckoutStageByIndex(tabIndex);
    }

    login() {
        this.authService.login(this.authService.checkoutRedirectRequest);
    }
}
