import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import {
    ApiTourInventoryService,
    B2CProfileState,
    ConfirmationDialogMessages,
    CountryList,
    ErrorDialogMessages,
    StatesList,
    UIState,
    debounceTimes,
    AuthService,
    toUpdateAspNetUser,
} from '@app/core';
import {
    Subject,
    debounceTime,
    filter,
    lastValueFrom,
    map,
    take,
    takeUntil,
} from 'rxjs';
import { DropdownModule } from 'primeng/dropdown';
import { PhoneNumberComponent } from '@app/shared';
import { TooltipModule } from 'primeng/tooltip';

@Component({
    standalone: true,
    selector: 'app-contact-info',
    templateUrl: './contact-info.component.html',
    styleUrls: ['./contact-info.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        InputTextModule,
        DropdownModule,
        ButtonModule,
        PhoneNumberComponent,
        TooltipModule,
    ],
})
export class ContactInfoComponent {
    profileState = inject(B2CProfileState);
    uiState = inject(UIState);
    apiTourInventoryService = inject(ApiTourInventoryService);
    authService = inject(AuthService);

    userContactForm = new FormGroup({
        firstName: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        lastName: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        email: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
            Validators.email,
        ]),
        phoneNumber: new FormControl('', [Validators.required]),
        address: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        address2: new FormControl(''),
        city: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        stateId: new FormControl(0, [
            Validators.required,
            Validators.maxLength(200),
        ]),
        countryId: new FormControl(0, [
            Validators.required,
            Validators.maxLength(200),
        ]),
        zipcode: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
    });
    private readonly isDestroyed$ = new Subject<void>();
    ngOnInit(): void {
        this.loadCountries().then(() => {
            this.profileState.userProfile$
                .pipe(
                    filter((res) => !!res),
                    take(1),
                    takeUntil(this.isDestroyed$)
                )
                .subscribe((res) => {
                    if (res && res.countryId !== null) {
                        this.loadStates(res.countryId).then(() => {
                            this.userContactForm.patchValue(res, {
                                emitEvent: false,
                            });
                        });
                    }
                });
        });
    }

    ngAfterViewInit(): void {
        this.userContactForm.controls.countryId.valueChanges
            .pipe(
                takeUntil(this.isDestroyed$),
                filter((res) => !!res),
                debounceTime(debounceTimes.formDebounce)
            )
            .subscribe((selectedCountry) => {
                this.loadStates(selectedCountry ? +selectedCountry : undefined);
            });
    }

    ngOnDestroy(): void {
        this.isDestroyed$.next();
        this.isDestroyed$.complete();
    }

    states: StatesList[] = [];
    countries: CountryList[] = [];
    loadCountries(): Promise<CountryList[]> {
        return lastValueFrom(
            this.apiTourInventoryService
                .getCountryList()
                .pipe(map((res) => res.data))
        ).then((data) => {
            this.countries = data;
            return data;
        });
    }

    loadStates(country?: number): Promise<StatesList[]> {
        this.states = [];
        if (country) {
            return lastValueFrom(
                this.apiTourInventoryService
                    .getStateList(country)
                    .pipe(map((res) => res.data))
            ).then((data) => {
                this.states = data;
                return data;
            });
        }
        return Promise.resolve([]);
    }

    countryChange() {
        this.userContactForm.controls.stateId.reset();
    }

    submitContactForm(): void {
        if (!this.userContactForm.valid) {
            Object.values(this.userContactForm.controls).forEach((control) => {
                control.markAsDirty();
                control.markAsTouched();
            });
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.b2c.profile.editIncompleteProfile
                    .title,
                description:
                    ErrorDialogMessages.b2c.profile.editIncompleteProfile
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.b2c.profile
                            .editIncompleteProfile.buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }

        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.b2c.profile.updateProfile.title,
            description:
                ConfirmationDialogMessages.b2c.profile.updateProfile
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.b2c.profile.updateProfile
                        .buttons.cancel,
                    onClick: () => {},
                },
                {
                    text: ConfirmationDialogMessages.b2c.profile.updateProfile
                        .buttons.saveChanges,
                    onClick: () => {
                        this.updateUserProfile();
                    },
                    isPrimary: true,
                },
            ],
        });
    }

    updateUserProfile(): void {
        const userProfile = this.profileState.userProfile$.getValue();
        this.profileState
            .updateProfile(
                toUpdateAspNetUser({
                    currentUser: userProfile,
                    updateUser: {
                        firstName: this.userContactForm.value.firstName || '',
                        lastName: this.userContactForm.value.lastName || '',
                        address: this.userContactForm.value.address || '',
                        address2: this.userContactForm.value.address2 || '',
                        city: this.userContactForm.value.city || '',
                        phoneNumber:
                            this.userContactForm.value.phoneNumber || '',
                        zipcode: this.userContactForm.value.zipcode || '',
                        email:
                            this.userContactForm.value.email ||
                            userProfile?.email ||
                            '',
                        stateId: +(this.userContactForm.value.stateId || 0),
                        countryId: +(this.userContactForm.value.countryId || 0),
                        stateName:
                            this.states[
                                Number(this.userContactForm.value.countryId)
                            ].stateName,
                        countryName:
                            this.countries[
                                Number(this.userContactForm.value.countryId) - 1
                            ].countryName,
                    },
                })
            )
            .catch(() => {
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.b2c.profile.updateProfileError
                        .title,
                    description:
                        ErrorDialogMessages.b2c.profile.updateProfileError
                            .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.profile
                                .updateProfileError.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    resetPassword() {
        this.authService.loginWithRedirect(
            this.authService.resetPasswordRequest
        );
    }
}
