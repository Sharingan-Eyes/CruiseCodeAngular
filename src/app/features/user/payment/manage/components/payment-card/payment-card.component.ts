import { CommonModule } from '@angular/common';
import { Component, Input, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import {
    B2CPaymentState,
    ConfirmationDialogMessages,
    FeatureFlagState,
    SavedPaymentInfoOverview,
    UIState,
    UserCreditCardDetails,
} from '@app/core';
import { CcIdentificationComponent } from '@app/shared';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-payment-card',
    templateUrl: './payment-card.component.html',
    styleUrls: ['./payment-card.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        DividerModule,
        CcIdentificationComponent,
    ],
})
export class PaymentCardComponent {
    @Input() paymentInfo: UserCreditCardDetails | undefined;

    uiState = inject(UIState);
    paymentsState = inject(B2CPaymentState);
    featureFlagState = inject(FeatureFlagState);
    prodB2cFeatures$ = this.featureFlagState.prodFeatures$.pipe(
        map((prodFeatures) => prodFeatures.b2c)
    );
    isEditPaymentEnabled$ = this.prodB2cFeatures$.pipe(
        map(
            (prodB2cFeatures) =>
                prodB2cFeatures['payments']['pages']['overview']['features'][
                    'editPayment'
                ]
        )
    );
    isRemovePaymentEnabled$ = this.prodB2cFeatures$.pipe(
        map(
            (prodB2cFeatures) =>
                prodB2cFeatures['payments']['pages']['overview']['features'][
                    'deletePayment'
                ]
        )
    );
    remove(): void {
        const paymentId = this.paymentInfo?.id;
        if (!paymentId) {
            return;
        }
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.b2c.payments.removePaymentMethod
                .title,
            description:
                ConfirmationDialogMessages.b2c.payments.removePaymentMethod
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.b2c.payments
                        .removePaymentMethod.buttons.cancel,
                    isPrimary: true,
                    onClick: () => {
                        // close dialog
                    },
                },
                {
                    text: ConfirmationDialogMessages.b2c.payments
                        .removePaymentMethod.buttons.removeCard,
                    isPrimary: false,
                    onClick: () => {
                        this.paymentsState.deletePayment(paymentId);
                    },
                },
            ],
        });
    }
}
