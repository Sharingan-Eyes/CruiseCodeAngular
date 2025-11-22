import { Component, inject } from '@angular/core';
import {
    ApiB2CService,
    AuthService,
    CartState,
    CheckoutState,
    UserState,
    debounceTimes,
} from '@app/core';
import { CheckoutService } from '../../../checkout.service';
import {
    ReactiveFormsModule,
    FormControl,
    FormGroup,
    Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import {
    Subject,
    debounceTime,
    filter,
    lastValueFrom,
    take,
    takeUntil,
    map,
    switchMap,
} from 'rxjs';
import { PhoneNumberComponent } from '@app/shared';
import { TooltipModule } from 'primeng/tooltip';

@Component({
    standalone: true,
    selector: 'app-contact-form',
    templateUrl: './contact-form.component.html',
    styleUrls: ['./contact-form.component.scss'],
    imports: [
        ReactiveFormsModule,
        CommonModule,
        ButtonModule,
        InputTextModule,
        InputTextareaModule,
        PhoneNumberComponent,
        TooltipModule,
    ],
})
export class ContactFormComponent {
    checkoutService = inject(CheckoutService);
    b2cService = inject(ApiB2CService);
    authService = inject(AuthService);
    checkoutState = inject(CheckoutState);
    userState = inject(UserState);
    cartState = inject(CartState);
    isLoggedIn$ = this.userState.user$.pipe(map((user) => user != null));
    isAgent$ = this.authService.isAgent$;
    cart$ = this.cartState.cart$;
    userExists = false;

    defaultFormValidation = [Validators.required, Validators.maxLength(200)];
    contactInfo = new FormGroup({
        firstName: new FormControl('', this.defaultFormValidation),
        lastName: new FormControl('', this.defaultFormValidation),
        email: new FormControl('', [
            ...this.defaultFormValidation,
            Validators.email,
        ]),
        emailConfirm: new FormControl('', [
            ...this.defaultFormValidation,
            Validators.email,
        ]),
        primaryPhoneNumber: new FormControl('', [Validators.required]),
        secondaryPhoneNumber: new FormControl(''),
        requests: new FormControl(''),
    });
    destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.checkoutService.setupContactInfoForm(this.contactInfo);

        // patch value based off the lead traveler info
        this.cart$.pipe(take(1)).subscribe((res) => {
            // only patch value if cart is not empty
            if (res.cartItems && Object.keys(res.cartItems).length > 0) {
                // if more than 1 item in cart, use the first lead traveler
                const firstCartItem = Object.values(res.cartItems)[0];
                this.contactInfo.patchValue({
                    firstName: firstCartItem.leadFirstName || '',
                    lastName: firstCartItem.leadLastName || '',
                });
            }
        });
        if (this.authService.isLoggedIn()) {
            this.authService.isAgent$
                .pipe(
                    filter((isAgent) => !isAgent),
                    switchMap(() => {
                        return this.checkoutService.contactInfo$.pipe(
                            filter(
                                (res) =>
                                    !!res &&
                                    Object.values(res).some(
                                        (val: string) => !!val
                                    )
                            ),
                            take(1)
                        );
                    })
                )
                .subscribe((res) => {
                    // patch value for signed in users NOT agents
                    if (res) {
                        // only patch their email, first name and last name will be pulled from the cart
                        this.contactInfo.patchValue({
                            email: res.email,
                            emailConfirm: res.emailConfirm,
                        });
                        if (res.email) {
                            this.contactInfo.get('email')?.disable();
                        }
                    }
                });
        }
        this.contactInfo.valueChanges
            .pipe(
                debounceTime(debounceTimes.formDebounce),
                takeUntil(this.destroyed$)
            )
            .subscribe(() => {
                if (
                    this.contactInfo.value.email &&
                    this.authService.isLoggedIn()
                ) {
                    this.contactInfo.patchValue(
                        {
                            emailConfirm: this.contactInfo.value.email,
                        },
                        {
                            emitEvent: false,
                        }
                    );
                }
                const formValues = this.contactInfo.getRawValue();
                this.checkoutService.updateContactInfo(
                    formValues,
                    !this.contactInfo.invalid
                );
            });

        // Disable checking for email is associated with existing account here
        // combineLatest([
        //     this.contactInfo.controls.email.valueChanges,
        //     this.contactInfo.controls.emailConfirm.valueChanges,
        // ])
        //     .pipe(debounceTime(300), takeUntil(this.destroyed$))
        //     .subscribe(() => {
        //         const formValues = this.contactInfo.getRawValue();
        //         if (
        //             formValues.email &&
        //             formValues.emailConfirm &&
        //             formValues.email === formValues.emailConfirm
        //         ) {
        //             this.checkIfUserExists();
        //         }
        //     });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    next(): void {
        this.checkoutService.setCheckoutStage('shipping');
    }

    checkIfUserExists() {
        if (this.authService.isLoggedIn()) {
            // no need to check if user exists if they're already logged in
            return;
        }
        lastValueFrom(
            this.checkoutState.checkIfUserExists(
                this.contactInfo.value.email as string
            )
        ).then((exists) => {
            // this.userExists = exists;
            this.authService.loginWithRedirect(
                this.authService.checkoutRedirectRequest,
                '/checkout'
            );
        });
    }

    login(): void {
        this.authService.loginWithRedirect();
    }
}
