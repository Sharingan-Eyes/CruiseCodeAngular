import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import {
    LoaderEmbedComponent,
    LoaderStaticComponent,
    TimeFormatPipe,
} from '@app/shared';
import {
    ErrorDialogMessages,
    UIState,
    ConfirmationDialogMessages,
    ApiRoutes,
    ApiTourInventoryService,
} from '@app/core';
import { ButtonModule } from 'primeng/button';
import { lastValueFrom, map } from 'rxjs';
import { environment } from 'src/environments/environment';

@Component({
    standalone: true,
    selector: 'app-booking-confirmation-proxy',
    template: `<div></div>`,
    imports: [CommonModule, RouterModule],
})
export class BookingConfirmationProxyComponent {
    activatedRoute = inject(ActivatedRoute);
    router = inject(Router);
    uiState = inject(UIState);
    apiTourInventoryService = inject(ApiTourInventoryService);

    ngOnInit() {
        this.uiState.showLoadingIndicator();
        const bookingId = this.activatedRoute.snapshot.paramMap.get('id');
        if (bookingId) {
            lastValueFrom(
                this.apiTourInventoryService.getBookingByBookingId(bookingId)
            )
                .then((res) => {
                    if (res?.data && res.data.length > 0) {
                        const reservationBookingId =
                            res.data[0].reservationBookingId;
                        if (reservationBookingId) {
                            this.router.navigate([
                                '/confirmation',
                                reservationBookingId,
                            ]);
                        }
                    } else {
                        this.router.navigate(['/']);
                    }
                    this.uiState.hideLoadingIndicator();
                })
                .catch(() => {
                    this.router.navigate(['/']);
                    this.uiState.hideLoadingIndicator();
                });
        } else {
            this.router.navigate(['/']);
            this.uiState.hideLoadingIndicator();
        }
    }
}
