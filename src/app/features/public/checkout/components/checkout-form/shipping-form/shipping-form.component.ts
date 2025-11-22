import { ChangeDetectorRef, Component, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ApiTourInventoryService,
    AuthService,
    UserState,
    debounceTimes,
} from '@app/core';
import { Dropdown, DropdownModule } from 'primeng/dropdown';
import { CheckoutService } from '../../../checkout.service';
import {
    map,
    lastValueFrom,
    takeUntil,
    Subject,
    filter,
    take,
    debounceTime,
    switchMap,
} from 'rxjs';
import {
    FormControl,
    FormGroup,
    Validators,
    ReactiveFormsModule,
} from '@angular/forms';
import { CountryList, StatesList } from '@app/core';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';

@Component({
    standalone: true,
    selector: 'app-shipping-form',
    templateUrl: './shipping-form.component.html',
    styleUrls: ['./shipping-form.component.scss'],
    imports: [
        CommonModule,
        ButtonModule,
        DropdownModule,
        InputTextModule,
        ReactiveFormsModule,
    ],
})
export class ShippingFormComponent {
    states: StatesList[] = [];
    countries: CountryList[] = [];
    destroyed$ = new Subject<void>();

    tourInventoryService = inject(ApiTourInventoryService);
    checkoutService = inject(CheckoutService);
    authService = inject(AuthService);
    userState = inject(UserState);
    cd = inject(ChangeDetectorRef);
    isAgent$ = this.authService.isAgent$;
    defaultFormValidation = [Validators.maxLength(200)];
    shippingInfo = new FormGroup({
        shippingFirstName: new FormControl('', this.defaultFormValidation),
        shippingLastName: new FormControl('', this.defaultFormValidation),
        shippingAddress: new FormControl('', this.defaultFormValidation),
        shippingCity: new FormControl('', this.defaultFormValidation),
        shippingZipCode: new FormControl('', this.defaultFormValidation),
        countryId: new FormControl(0, this.defaultFormValidation),
        stateId: new FormControl(0, this.defaultFormValidation),
    });

    ngOnInit(): void {
        this.checkoutService.setupShippingInfoForm(this.shippingInfo);
        this.loadCountries().then(() => {
            if (this.authService.isLoggedIn()) {
                this.authService.isAgent$
                    .pipe(
                        filter((isAgent) => !isAgent),
                        take(1),
                        switchMap(() => {
                            return this.checkoutService.shippingInfo$.pipe(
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
                        if (res?.country && res?.state) {
                            this.loadStates(+res.country).then(() => {
                                this.shippingInfo.patchValue({
                                    ...res,
                                    countryId:
                                        ('country' in res && res.country
                                            ? +res.country
                                            : 0) || 0,
                                    stateId:
                                        ('state' in res && res.state
                                            ? +res.state
                                            : 0) || 0,
                                });
                            });
                        }
                    });
            }
        });
    }
    ngAfterViewInit(): void {
        this.shippingInfo.valueChanges
            .pipe(takeUntil(this.destroyed$))
            .subscribe(() => {
                this.checkoutService.updateShippingInfo(
                    {
                        ...this.shippingInfo.getRawValue(),
                        country: +(
                            this.shippingInfo.getRawValue().countryId || 0
                        ),
                        state: +(this.shippingInfo.getRawValue().stateId || 0),
                    },
                    !this.shippingInfo.invalid
                );
            });
        this.shippingInfo.controls.countryId.valueChanges
            .pipe(
                takeUntil(this.destroyed$),
                filter((res) => !!res),
                debounceTime(debounceTimes.formDebounce)
            )
            .subscribe((selectedCountry) => {
                this.loadStates(selectedCountry ? +selectedCountry : undefined);
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    countryChange() {
        this.shippingInfo.controls.stateId.reset();
    }

    addLater(): void {
        // TODO: go next for now
        this.checkoutService.setCheckoutStage('payment');
    }

    next(): void {
        this.checkoutService.setCheckoutStage('payment');
    }

    loadCountries(): Promise<void> {
        return lastValueFrom(
            this.tourInventoryService
                .getCountryList()
                .pipe(map((res) => res.data))
        ).then((data) => {
            this.countries = data;
            return;
        });
    }

    loadStates(country?: number): Promise<void> {
        if (
            this.states &&
            this.states.length > 0 &&
            this.states[0].countryId === country
        ) {
            return Promise.resolve();
        }
        this.states = [];
        if (country) {
            return lastValueFrom(
                this.tourInventoryService
                    .getStateList(country)
                    .pipe(map((res) => res.data))
            ).then((data) => {
                this.states = data;
                return;
            });
        }
        return Promise.resolve();
    }
}
