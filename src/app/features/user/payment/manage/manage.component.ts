import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { PaymentCardComponent } from './components';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { DividerModule } from 'primeng/divider';
import { DropdownModule } from 'primeng/dropdown';
import { CcIdentificationComponent, HardcodeDirective } from '@app/shared';
import {
    B2CPaymentState,
    ErrorDialogMessages,
    FeatureFlagState,
    SuccessDialogMessages,
    UIState,
    UserCreditCardDetails,
} from '@app/core';
import { map, skip } from 'rxjs';
import { FormsModule } from '@angular/forms';
@Component({
    standalone: true,
    selector: 'app-manage',
    templateUrl: './manage.component.html',
    styleUrls: ['../../user-dashboard.scss', './manage.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        PaymentCardComponent,
        CcIdentificationComponent,
        DividerModule,
        DropdownModule,
        HardcodeDirective,
    ],
})
export class ManageComponent {
    paymentState = inject(B2CPaymentState);
    uiState = inject(UIState);
    featureFlagState = inject(FeatureFlagState);
    prodB2cFeatures$ = this.featureFlagState.prodFeatures$.pipe(
        map((prodFeatures) => prodFeatures.b2c)
    );
    isAddPaymentEnabled$ = this.prodB2cFeatures$.pipe(
        map(
            (prodB2cFeatures) =>
                prodB2cFeatures['payments']['pages']['overview']['features'][
                    'addPayment'
                ]
        )
    );
    payments$ = this.paymentState.payments$;

    primaryPayments$ = this.payments$.pipe(map((payments) => payments?.[0]));

    selectedPaymentOption: UserCreditCardDetails | undefined = undefined;

    ngOnInit(): void {
        this.paymentState.getPayments();
    }

    setSelectedPaymentOption(paymentOption: UserCreditCardDetails): void {
        this.paymentState
            .setPrimaryPaymentMethod(paymentOption.id.toString())
            .then(() => {
                this.uiState.openSuccessDialog({
                    title: SuccessDialogMessages.b2c.payments
                        .updatePrimaryPaymentMethodSucces.title,
                    description:
                        SuccessDialogMessages.b2c.payments
                            .updatePrimaryPaymentMethodSucces.description,
                    buttons: [
                        {
                            text: SuccessDialogMessages.b2c.payments
                                .updatePrimaryPaymentMethodSucces.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
            })
            .catch(() => {
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.b2c.payments
                        .updatePrimaryPaymentMethodError.title,
                    description:
                        ErrorDialogMessages.b2c.payments
                            .updatePrimaryPaymentMethodError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.payments
                                .updatePrimaryPaymentMethodError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
            });
    }
}
