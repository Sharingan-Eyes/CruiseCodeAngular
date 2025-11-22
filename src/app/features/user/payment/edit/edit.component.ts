import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { ButtonModule } from 'primeng/button';
import { InputMaskModule } from 'primeng/inputmask';
import { HardcodeDirective, CcIdentificationComponent } from '@app/shared';
import { Subject, filter, take, takeUntil } from 'rxjs';
import {
    B2CPaymentState,
    CreditCardPatterns,
    ErrorDialogMessages,
    UIState,
    inputMasks,
} from '@app/core';

@Component({
    standalone: true,
    selector: 'app-edit',
    templateUrl: './edit.component.html',
    styleUrls: ['../../user-dashboard.scss', './edit.component.scss'],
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
export class EditComponent {
    activatedRoute = inject(ActivatedRoute);
    paymentsState = inject(B2CPaymentState);
    uiState = inject(UIState);
    router = inject(Router);
    private cardId: string | null | undefined;
    masks = inputMasks;

    cardType: string | null = null;
    defaultFormValidation = [Validators.required, Validators.maxLength(200)];

    paymentDetails$ = this.paymentsState.paymentDetails$;

    editCardInfo = new FormGroup({
        cardHolderName: new FormControl('', this.defaultFormValidation),
        cardNumber: new FormControl('', this.defaultFormValidation),
        expDateMonth: new FormControl('', this.defaultFormValidation),
        expDateYear: new FormControl('', this.defaultFormValidation),
        cardCode: new FormControl('', this.defaultFormValidation),
    });
    destroyed$ = new Subject<void>();

    ngOnInit() {
        this.cardId = this.activatedRoute.snapshot.paramMap.get('id');
        this.paymentsState.loadPaymentDetails(Number(this.cardId));
        this.paymentsState.paymentDetails$
            .pipe(
                filter((res) => !!res),
                take(1)
            )
            .subscribe((res) => {
                this.editCardInfo.patchValue({
                    ...res,
                    expDateMonth: res?.expirationDate?.substring(0, 2),
                    expDateYear: res?.expirationDate?.substring(3, 5),
                });
            });

        this.editCardInfo.controls.cardNumber.valueChanges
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
        if (!this.cardId) {
            return;
        }
        if (!this.editCardInfo.valid) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.b2c.payments
                    .editPaymentMethodIncompleteForm.title,
                description:
                    ErrorDialogMessages.b2c.payments
                        .editPaymentMethodIncompleteForm.description,
                buttons: [
                    {
                        text: ErrorDialogMessages.b2c.payments
                            .editPaymentMethodIncompleteForm.buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            Object.values(this.editCardInfo.controls).forEach((control) => {
                control.markAsDirty();
            });
            return;
        }
        this.paymentsState.updatePayment({
            id: this.cardId,
            ...this.editCardInfo.getRawValue(),
        });
    }
}
