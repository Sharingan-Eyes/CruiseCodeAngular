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
import { InputMaskModule } from 'primeng/inputmask';
import { HardcodeDirective, CcIdentificationComponent } from '@app/shared';
import { Subject, takeUntil } from 'rxjs';
import {
    B2CPaymentState,
    CreditCardPatterns,
    ErrorDialogMessages,
    UIState,
    inputMasks,
} from '@app/core';
import { Router, RouterModule } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-new',
    templateUrl: './new.component.html',
    styleUrls: ['../../user-dashboard.scss', './new.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ReactiveFormsModule,
        InputTextModule,
        ButtonModule,
        HardcodeDirective,
        CcIdentificationComponent,
        InputMaskModule,
    ],
})
export class NewComponent {
    defaultFormValidation = [Validators.required, Validators.maxLength(200)];
    masks = inputMasks;
    paymentsState = inject(B2CPaymentState);
    uiState = inject(UIState);
    router = inject(Router);

    cardType: string | null = null;
    newCardInfo = new FormGroup({
        id: new FormControl(''),
        cardAlliasName: new FormControl(''),
        cardHolderName: new FormControl('', this.defaultFormValidation),
        cardNumber: new FormControl('', this.defaultFormValidation),
        expDateMonth: new FormControl('', this.defaultFormValidation),
        expDateYear: new FormControl('', this.defaultFormValidation),
        cardCode: new FormControl('', this.defaultFormValidation),
        cardType: new FormControl(''),
    });

    destroyed$ = new Subject<void>();

    ngOnInit() {
        this.newCardInfo.controls.cardNumber.valueChanges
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

    save() {
        if (!this.newCardInfo.valid) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.b2c.payments
                    .addNewPaymentMethodIncompleteForm.title,
                description:
                    ErrorDialogMessages.b2c.payments
                        .addNewPaymentMethodIncompleteForm.description,
                buttons: [
                    {
                        text: ErrorDialogMessages.b2c.payments
                            .addNewPaymentMethodIncompleteForm.buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            Object.values(this.newCardInfo.controls).forEach((control) => {
                control.markAsDirty();
            });
            return;
        }
        this.paymentsState.addNewPayment(this.newCardInfo.getRawValue());
    }
}
