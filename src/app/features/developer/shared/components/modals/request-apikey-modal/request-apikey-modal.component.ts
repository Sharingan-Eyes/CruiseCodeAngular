import { Component, inject } from '@angular/core';
import {
    BehaviorSubject,
    distinctUntilChanged,
    filter,
    lastValueFrom,
    map,
    take,
} from 'rxjs';
import { CommonModule } from '@angular/common';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ButtonModule } from 'primeng/button';
import { UIState } from 'src/app/features/developer/state';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { ApiConnectService, UserState } from '@app/core';
import { InputTextModule } from 'primeng/inputtext';

@Component({
    standalone: true,
    selector: 'app-request-apikey-modal',
    templateUrl: './request-apikey-modal.component.html',
    styleUrls: ['./request-apikey-modal.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        ButtonModule,
        DialogModule,
        InputTextModule,
        ProgressSpinnerModule,
    ],
})
export class RequestApiKeyModalComponent {
    uiState = inject(UIState);
    userState = inject(UserState);
    apiConnectService = inject(ApiConnectService);
    status$ = new BehaviorSubject<'idle' | 'loading' | 'success' | 'error'>(
        'idle'
    );
    requestApiKeyModal$ = this.uiState.modals$.pipe(
        map((modals) => modals.requestApiKey),
        distinctUntilChanged()
    );
    isOpen$ = this.requestApiKeyModal$.pipe(map((modal) => modal.isOpen));
    context$ = this.requestApiKeyModal$.pipe(map((modal) => modal.context));

    requestApiKeyForm = new FormGroup({
        email: new FormControl('', {
            validators: [Validators.required, Validators.email],
            nonNullable: true,
        }),
        companyName: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
        website: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
    });

    ngOnInit(): void {
        this.userState.user$
            .pipe(
                filter((user) => !!user),
                take(1)
            )
            .subscribe((user) => {
                if (
                    user?.email &&
                    !this.requestApiKeyForm.getRawValue().email
                ) {
                    // set default email to the user's logged-in email
                    // but allow them to modify this to something else
                    this.requestApiKeyForm.patchValue({
                        email: user.email,
                    });
                }
            });
    }

    close(): void {
        this.uiState.closeRequestApiKeyModal();
    }

    requestApiKey(isTest: boolean): void {
        if (this.requestApiKeyForm.invalid) {
            Object.values(this.requestApiKeyForm.controls).forEach(
                (control) => {
                    control.markAsDirty();
                    control.markAsTouched();
                }
            );
            return;
        }
        this.status$.next('loading');
        lastValueFrom(
            this.userState.user$.pipe(
                filter((user) => !!user),
                take(1)
            )
        )
            .then((user) => {
                const formValues = this.requestApiKeyForm.getRawValue();
                return lastValueFrom(
                    this.apiConnectService.requestApiKey(
                        {
                            id: '',
                            website: formValues.website,
                            companyName: formValues.companyName,
                            email: formValues.email,
                            associatedUserId: user?.b2CUserId || '',
                            createdDate: new Date().toISOString(),
                            accepted: false,
                        },
                        isTest
                    )
                )
                    .then(() => {
                        this.status$.next('success');
                    })
                    .catch(() => {
                        this.status$.next('error');
                    });
            })
            .catch(() => {
                this.status$.next('error');
            });
    }
}
