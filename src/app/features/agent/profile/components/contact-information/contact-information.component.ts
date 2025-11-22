import { CommonModule, Location } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import {
    ApiTourInventoryService,
    CountryList,
    NavigationState,
    AgentProfileState,
    StatesList,
    UIState,
    UserState,
    ErrorDialogMessages,
    ConfirmationDialogMessages,
    debounceTimes,
    B2CProfileState,
    B2CUser,
    AuthService,
} from '@app/core';
import { Router } from '@angular/router';
import { Agent } from '@app/core';
import { ButtonModule } from 'primeng/button';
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
@Component({
    standalone: true,
    selector: 'app-contact-information',
    templateUrl: './contact-information.component.html',
    styleUrls: ['./contact-information.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DropdownModule,
        InputTextModule,
        InputNumberModule,
        ButtonModule,
        DropdownModule,
        PhoneNumberComponent,
    ],
})
export class ContactInformationComponent {
    visible = false;
    uiState = inject(UIState);
    userState = inject(UserState);
    router = inject(Router);
    location = inject(Location);
    profileState = inject(AgentProfileState);
    navigationState = inject(NavigationState);
    apiTourInventoryService = inject(ApiTourInventoryService);
    b2cProfileState = inject(B2CProfileState);
    authService = inject(AuthService);
    isPrimaryAgent$ = this.profileState.isPrimaryAgent$;
    isLoading = false;

    userInfoForm = new FormGroup({
        firstName: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        lastName: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        email: new FormControl(
            { value: '', disabled: true },
            { validators: [Validators.required, Validators.maxLength(200)] }
        ),
    });

    companyInfoForm = new FormGroup({
        contactPersonFirstName: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),
        contactPersonLastName: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),
        phoneNumber: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
        email: new FormControl(
            { value: '', disabled: true },
            {
                validators: [
                    Validators.required,
                    Validators.maxLength(200),
                    Validators.email,
                ],
                nonNullable: true,
            }
        ),
        address1: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),
        address2: new FormControl('', {
            validators: [Validators.maxLength(200)],
            nonNullable: true,
        }),
        city: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),

        zipCode: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),

        website: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),
        partnerName: new FormControl('', { nonNullable: true }),
        stateId: new FormControl(0, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        countryId: new FormControl(0, {
            validators: [Validators.required],
            nonNullable: true,
        }),
    });

    private readonly isDestroyed$ = new Subject<void>();
    ngOnInit() {
        this.loadCountries().then(() => {
            this.profileState.agentProfile$
                .pipe(
                    filter((res) => !!res),
                    take(1)
                )
                .subscribe((res) => {
                    if (res) {
                        this.loadStates(res.countryId).then(() => {
                            this.companyInfoForm.patchValue(res, {
                                emitEvent: false,
                            });
                        });
                    }
                });
            this.profileState.userProfile$
                .pipe(
                    filter((res) => !!res),
                    take(1)
                )
                .subscribe((res) => {
                    if (res) {
                        this.userInfoForm.patchValue(
                            {
                                firstName: res.firstName,
                                lastName: res.lastName,
                                email: res.email,
                            },
                            { emitEvent: false }
                        );
                    }
                });
            this.isPrimaryAgent$
                .pipe(takeUntil(this.isDestroyed$))
                .subscribe((isPrimaryAgent) => {
                    if (!isPrimaryAgent) {
                        this.companyInfoForm.disable();
                    } else {
                        this.companyInfoForm.enable();
                    }
                });
        });
    }

    ngAfterViewInit(): void {
        this.companyInfoForm.controls.countryId.valueChanges
            .pipe(
                takeUntil(this.isDestroyed$),
                filter((res) => !!res),
                debounceTime(debounceTimes.formDebounce)
            )
            .subscribe((selectedCountry) => {
                this.loadStates(selectedCountry ? +selectedCountry : undefined);
                this.companyInfoForm.controls.stateId.reset();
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

    submitUpdateUserForm(): void {
        if (!this.userInfoForm.valid) {
            Object.values(this.userInfoForm.controls).forEach((control) => {
                control.markAsTouched();
                control.markAsDirty();
            });
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.agent.profile.editIncompleteProfile
                    .title,
                description:
                    ErrorDialogMessages.agent.profile.editIncompleteProfile
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.agent.profile
                            .editIncompleteProfile.buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }

        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.agent.profile.updateProfile.title,
            description:
                ConfirmationDialogMessages.agent.profile.updateProfile
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.agent.profile.updateProfile
                        .buttons.cancel,
                    onClick: () => {},
                },
                {
                    text: ConfirmationDialogMessages.agent.profile.updateProfile
                        .buttons.saveChanges,
                    onClick: () => {
                        this.updateUserProfile();
                    },
                    isPrimary: true,
                },
            ],
        });
    }

    submitUpdateAgentForm(): void {
        if (!this.companyInfoForm.valid) {
            Object.values(this.companyInfoForm.controls).forEach((control) => {
                control.markAsTouched();
                control.markAsDirty();
            });
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.agent.profile.editIncompleteProfile
                    .title,
                description:
                    ErrorDialogMessages.agent.profile.editIncompleteProfile
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.agent.profile
                            .editIncompleteProfile.buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }

        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.agent.profile.updateProfile.title,
            description:
                ConfirmationDialogMessages.agent.profile.updateProfile
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.agent.profile.updateProfile
                        .buttons.cancel,
                    onClick: () => {},
                },
                {
                    text: ConfirmationDialogMessages.agent.profile.updateProfile
                        .buttons.saveChanges,
                    onClick: () => {
                        this.updateAgentProfile();
                    },
                    isPrimary: true,
                },
            ],
        });
    }

    updateUserProfile(): void {
        if (this.isLoading) {
            return;
        }
        this.isLoading = true;
        const userProfile = this.b2cProfileState.userProfile$.getValue() || {};

        this.b2cProfileState
            .updateProfile({
                ...userProfile,
                firstName: this.userInfoForm.value.firstName?.toString() || '',
                lastName: this.userInfoForm.value.lastName?.toString() || '',
            } as B2CUser)
            .then(() => {
                this.isLoading = false;
            })
            .catch(() => {
                this.isLoading = false;
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.agent.profile.updateProfileError
                        .title,
                    description:
                        ErrorDialogMessages.agent.profile.updateProfileError
                            .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .updateProfileError.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    updateAgentProfile(): void {
        if (this.isLoading) {
            return;
        }
        this.isLoading = true;
        const agentProfile = this.profileState.agentProfile$.getValue();
        const userProfile = this.b2cProfileState.userProfile$.getValue();

        if (!agentProfile) {
            return;
        }
        this.profileState
            .updateAgentProfile({
                ...agentProfile,
                ...this.companyInfoForm.value,
                address2: this.companyInfoForm.value.address2 || '', // default to empty string because this can't be null on the backend
                partnerId: this.profileState.getPartnerId(),
                stateName:
                    this.states[Number(this.companyInfoForm.value.countryId)]
                        .stateName,
                countryName:
                    this.countries[
                        Number(this.companyInfoForm.value.countryId) - 1
                    ].countryName,
                notes: '',
            })
            .then(() => {
                if (userProfile) {
                    return this.b2cProfileState
                        .updateProfile({
                            ...userProfile,
                            firstName:
                                this.companyInfoForm.value.contactPersonFirstName?.toString() ||
                                '',
                            lastName:
                                this.companyInfoForm.value.contactPersonLastName?.toString() ||
                                '',
                            phoneNumber:
                                this.companyInfoForm.value.phoneNumber?.toString() ||
                                '',
                            address:
                                this.companyInfoForm.value.address1?.toString() ||
                                '',
                            address2:
                                this.companyInfoForm.value.address2?.toString() ||
                                '',
                            city:
                                this.companyInfoForm.value.city?.toString() ||
                                '',
                            zipcode:
                                this.companyInfoForm.value.zipCode?.toString() ||
                                '',
                            userWebsite:
                                this.companyInfoForm.value.website?.toString() ||
                                '',
                            stateId: this.companyInfoForm.value.stateId || 0,
                            countryId:
                                this.companyInfoForm.value.countryId || 0,
                            stateName:
                                this.states[
                                    Number(this.companyInfoForm.value.countryId)
                                ].stateName,
                            countryName:
                                this.countries[
                                    Number(
                                        this.companyInfoForm.value.countryId
                                    ) - 1
                                ].countryName,
                        })
                        .then(() => {
                            return Promise.resolve();
                        });
                }
                return Promise.resolve();
            })
            .then(() => {
                this.isLoading = false;
            })
            .catch(() => {
                this.isLoading = false;
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.agent.profile.updateProfileError
                        .title,
                    description:
                        ErrorDialogMessages.agent.profile.updateProfileError
                            .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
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

    back(): void {
        if (this.navigationState.hasHistory()) {
            this.location.back();
        } else {
            this.router.navigate(['/agent']);
        }
    }
}
