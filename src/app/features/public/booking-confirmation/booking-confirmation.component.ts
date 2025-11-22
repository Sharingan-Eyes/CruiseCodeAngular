import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { TimeFormatPipe } from '@app/shared';
import { BookingConfirmationService } from './booking-confirmation.service';
import {
    ErrorDialogMessages,
    UIState,
    ConfirmationDialogMessages,
    QrCodeService,
} from '@app/core';
import { ButtonModule } from 'primeng/button';
import { map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-booking-confirmation',
    templateUrl: './booking-confirmation.component.html',
    styleUrls: ['./booking-confirmation.component.scss'],
    imports: [CommonModule, RouterModule, ButtonModule, TimeFormatPipe],
    providers: [BookingConfirmationService],
})
export class BookingConfirmationComponent {
    activatedRoute = inject(ActivatedRoute);
    uiState = inject(UIState);
    bookingConfirmationService = inject(BookingConfirmationService);
    qrCodeService = inject(QrCodeService);
    reservationBookingId: string | undefined | null;

    bookingEmail$ = this.bookingConfirmationService.bookingEmail$;
    bookings$ = this.bookingConfirmationService.bookings$.pipe(
        map((bookings) => {
            return bookings.map((booking) => ({
                ...booking,
                qrcode: this.qrCodeService.generateQrCodeUrl(
                    booking.reservationBookingId,
                    `${booking.bookingID}`
                ),
            }));
        })
    );
    resendEmailIsLoading = false;
    resendEmailSuccessMessage = '';

    ngOnInit() {
        this.reservationBookingId =
            this.activatedRoute.snapshot.paramMap.get('id');

        if (this.reservationBookingId) {
            this.bookingConfirmationService.getBookingDetails(
                this.reservationBookingId
            );
        }
    }

    resendEmail() {
        if (!this.reservationBookingId) {
            return;
        }
        this.resendEmailIsLoading = true;
        this.bookingConfirmationService
            .resendEmail(this.reservationBookingId)
            .then((res) => {
                this.resendEmailIsLoading = false;
                this.resendEmailSuccessMessage = res.message;
                this.uiState.openSuccessDialog({
                    title: ConfirmationDialogMessages.public.bookingConfirmation
                        .resendEmailSuccess.title,
                    description:
                        ConfirmationDialogMessages.public.bookingConfirmation
                            .resendEmailSuccess.description,
                    buttons: [
                        {
                            text: ConfirmationDialogMessages.public
                                .bookingConfirmation.resendEmailSuccess.buttons
                                .close,
                            isPrimary: true,
                            onClick: () => {},
                        },
                    ],
                });
            })
            .catch(() => {
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.public.bookingConfirmation
                        .resendEmailError.title,
                    description:
                        ErrorDialogMessages.public.bookingConfirmation
                            .resendEmailError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.public.bookingConfirmation
                                .resendEmailError.buttons.close,
                            isPrimary: true,
                            onClick: () => {},
                        },
                    ],
                });
                this.resendEmailIsLoading = false;
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.public.bookingConfirmation
                        .resendEmailError.title,
                    description:
                        ErrorDialogMessages.public.bookingConfirmation
                            .resendEmailError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.public.bookingConfirmation
                                .resendEmailError.buttons.close,
                            isPrimary: true,
                            onClick: () => {},
                        },
                    ],
                });
            });
    }
}
