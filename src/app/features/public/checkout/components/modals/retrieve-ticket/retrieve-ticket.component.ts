import { Component, inject } from '@angular/core';
import {
    CheckoutState,
    ErrorDialogMessages,
    PasswordValidators,
    UIState,
} from '@app/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { PasswordModule } from 'primeng/password';
import { DividerModule } from 'primeng/divider';
import {
    Subject,
    distinctUntilChanged,
    filter,
    map,
    takeUntil,
    tap,
} from 'rxjs';
import {
    ReactiveFormsModule,
    FormControl,
    FormGroup,
    Validators,
    FormsModule,
    AbstractControl,
} from '@angular/forms';
import { CheckoutService } from '../../../checkout.service';

@Component({
    standalone: true,
    selector: 'app-retrieve-ticket',
    templateUrl: './retrieve-ticket.component.html',
    styleUrls: ['./retrieve-ticket.component.scss'],
    imports: [
        CommonModule,
        ButtonModule,
        DialogModule,
        ReactiveFormsModule,
        PasswordModule,
        FormsModule,
        DividerModule,
    ],
})
export class RetrieveTicketComponent {
    uiState = inject(UIState);
    checkoutState = inject(CheckoutState);
    checkoutService = inject(CheckoutService);
    retrieveTicket$ = this.uiState.modals$.pipe(
        map((modals) => modals.retrieveTicket),
        distinctUntilChanged()
    );
    isOpen = false;

    private destroyed$ = new Subject<void>();

    accountPassword = new FormGroup(
        {
            password: new FormControl('', [
                Validators.required,
                ...PasswordValidators,
            ]),
            passwordRetype: new FormControl('', [
                Validators.required,
                ...PasswordValidators,
            ]),
        },
        { validators: this.passwordMatchValidator }
    );

    ngOnInit(): void {
        this.retrieveTicket$
            .pipe(
                takeUntil(this.destroyed$),
                tap((modal) => {
                    this.isOpen = modal.isOpen;
                }),
                filter((modal) => modal.isOpen)
            )
            .subscribe();

        this.accountPassword.controls.password.valueChanges
            .pipe(takeUntil(this.destroyed$))
            .subscribe((password) => {
                this.checkPassword(password || '');
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    submit(): void {
        const password = this.accountPassword.getRawValue().password;
        if (this.accountPassword.invalid || !password) {
            Object.values(this.accountPassword.controls).forEach((control) => {
                control.markAsDirty();
            });
            return;
        }
        this.checkoutService.retrieveTicket(password).catch((er) => {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.public.checkout
                    .retrieveTicketCreateAccountFail.title,
                description:
                    ErrorDialogMessages.public.checkout
                        .retrieveTicketCreateAccountFail.description,
                buttons: [
                    {
                        text: ErrorDialogMessages.public.checkout
                            .retrieveTicketCreateAccountFail.buttons.close,
                        isPrimary: true,
                        onClick: () => {
                            this.checkoutState
                                .navigateToBookingConfirmation()
                                .catch(() => {
                                    // do nothing, just leave them on the current page
                                });
                        },
                    },
                ],
            });
        });
        this.close();
    }

    close(): void {
        this.uiState.closeRetrieveTicketModal();
        this.checkoutState.navigateToBookingConfirmation();
    }

    passwordValidationPromptMapping = {
        lengthCheck: false,
        uppercaseCheck: false,
        digitCheck: false,
        specialCharactersCheck: false,
    };
    checkPassword(password: string) {
        this.passwordValidationPromptMapping = {
            lengthCheck: password.length >= 8,
            uppercaseCheck: /[A-Z]/.test(password),
            digitCheck: /\d+/g.test(password),
            specialCharactersCheck: /[!@#$%&]/.test(password),
        };
    }

    passwordMatchValidator(accountPassword: AbstractControl) {
        const password = accountPassword.get('password')?.value;
        const passwordRetype = accountPassword.get('passwordRetype')?.value;

        if (password !== passwordRetype) {
            return { passwordMismatch: true };
        } else {
            return null;
        }
    }
}
