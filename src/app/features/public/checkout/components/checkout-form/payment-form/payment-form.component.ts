import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    FormControl,
    FormGroup,
    Validators,
    ReactiveFormsModule,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { filter, map, Subject, take, takeUntil } from 'rxjs';
import { CheckboxModule } from 'primeng/checkbox';
import { InputMaskModule } from 'primeng/inputmask';
import {
    AuthService,
    CreditCardPatterns,
    inputMasks,
    UserState,
    CreditCardExpiredYearOptions,
    CreditCardExpiredMonthOptions,
} from '@app/core';
import {
    CcIdentificationComponent,
    CreditCardIconsComponent,
} from '@app/shared';
import { DropdownModule } from 'primeng/dropdown';
import { CheckoutService } from '../../../checkout.service';

@Component({
    standalone: true,
    selector: 'app-payment-form',
    templateUrl: './payment-form.component.html',
    styleUrls: ['./payment-form.component.scss'],
    imports: [
        ReactiveFormsModule,
        CreditCardIconsComponent,
        InputTextModule,
        ButtonModule,
        CommonModule,
        CheckboxModule,
        CcIdentificationComponent,
        InputMaskModule,
        DropdownModule,
    ],
})
export class PaymentFormComponent {
    checkoutService = inject(CheckoutService);
    authService = inject(AuthService);
    userState = inject(UserState);
    cardType: string | null = null;
    masks = inputMasks;
    ccYearOptions = CreditCardExpiredYearOptions;
    ccMonthOptions = CreditCardExpiredMonthOptions;
    cartItems$ = this.checkoutService.cartItems$;

    isLoggedIn$ = this.userState.user$.pipe(map((user) => user != null));
    user$ = this.userState.user$;
    allowInvoice$ = this.userState.user$.pipe(
        map(
            (user) =>
                (user &&
                    'isAllowuserInvoice' in user &&
                    user.isAllowuserInvoice === true) ||
                user?.agent?.allowInvoice
        )
    );
    defaultFormValidation = [Validators.required, Validators.maxLength(200)];
    paymentInfo = new FormGroup({
        cardHolderName: new FormControl('', this.defaultFormValidation),
        cardNumber: new FormControl('', [
            Validators.required,
            Validators.pattern('^[s0-9]*$'),
            Validators.minLength(14),
            Validators.maxLength(16),
        ]),
        expDateMonth: new FormControl('', [
            Validators.required,
            Validators.pattern('^[0-9]*$'),
            Validators.minLength(2),
            Validators.maxLength(2),
        ]),
        expDateYear: new FormControl('', [
            Validators.required,
            Validators.pattern('^[0-9]*$'),
            Validators.minLength(1),
            Validators.maxLength(2),
        ]),
        cardCode: new FormControl('', [
            Validators.required,
            Validators.pattern('^[0-9]*$'),
            Validators.minLength(3),
            Validators.maxLength(4),
        ]),
        invoiceLater: new FormControl(false),
        saveCardInformation: new FormControl(true),
    });

    destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.checkoutService.setupPaymentInfoForm(this.paymentInfo);
        if (this.authService.isLoggedIn()) {
            this.checkoutService.paymentInfo$
                .pipe(
                    filter(
                        (res) =>
                            !!res &&
                            Object.values(res).some((val: string) => !!val)
                    ),
                    take(1)
                )
                .subscribe((res) => {
                    if (res) {
                        this.paymentInfo.patchValue(res);
                    }
                });
        }
        this.paymentInfo.valueChanges
            .pipe(takeUntil(this.destroyed$))
            .subscribe(() => {
                this.checkoutService.updatePaymentInfo(
                    this.paymentInfo.getRawValue(),
                    !this.paymentInfo.invalid
                );
            });

        this.paymentInfo.controls.invoiceLater.valueChanges
            .pipe(takeUntil(this.destroyed$))
            .subscribe((invoiceLater) => {
                if (invoiceLater === true) {
                    // disable all card info fields
                    this.paymentInfo.controls.cardHolderName.disable();
                    this.paymentInfo.controls.cardNumber.disable();
                    this.paymentInfo.controls.expDateMonth.disable();
                    this.paymentInfo.controls.expDateYear.disable();
                    this.paymentInfo.controls.cardCode.disable();
                } else {
                    // enable all card info fields
                    this.paymentInfo.controls.cardHolderName.enable();
                    this.paymentInfo.controls.cardNumber.enable();
                    this.paymentInfo.controls.expDateMonth.enable();
                    this.paymentInfo.controls.expDateYear.enable();
                    this.paymentInfo.controls.cardCode.enable();
                }
            });

        this.paymentInfo.controls.cardNumber.valueChanges
            .pipe(takeUntil(this.destroyed$))
            .subscribe((cardNumber) => {
                if (cardNumber && cardNumber.length > 0) {
                    // find card type
                    const matchedPattern = Object.entries(
                        CreditCardPatterns
                    ).find(([key, value]) => {
                        if (value.test(cardNumber)) {
                            return true;
                        }
                        return false;
                    });
                    if (matchedPattern) {
                        this.cardType = matchedPattern[0];
                    } else {
                        this.cardType = null;
                    }
                }
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    book(): void {
        this.checkoutService.book();
    }
}
