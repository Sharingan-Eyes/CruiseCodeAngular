import { CommonModule } from '@angular/common';
import { Component, HostListener, inject } from '@angular/core';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import {
    BookingInformationComponent,
    CancelBookingModalComponent,
    CreditCardInfoModalComponent,
    MobileFooterComponent,
    ModifyCruiseModalComponent,
    ModifyTimeModalComponent,
    NotesComponent,
    PassengerInformationComponent,
    PickupInformationComponent,
    PriceSummaryComponent,
    TourCardComponent,
} from './components';
import { ManageService } from './manage.service';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { Observable, map } from 'rxjs';
import { DialogModule } from 'primeng/dialog';
import {
    AdditionalBookingDetails,
    ApiPickupLocationItem,
    BookingDetails,
    ConfirmationDialogMessages,
    FeatureFlagState,
    ShipByTour,
    TourInventoryDetails,
    TourTimes,
    UIState,
    UnsavedComponent,
} from '@app/core';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
@Component({
    standalone: true,
    selector: 'app-manage',
    templateUrl: './manage.component.html',
    styleUrls: ['./manage.component.scss', '../../agent-dashboard.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        DialogModule,
        DividerModule,
        ProgressSpinnerModule,
        BookingInformationComponent,
        NotesComponent,
        PassengerInformationComponent,
        PickupInformationComponent,
        PriceSummaryComponent,
        TourCardComponent,
        MobileFooterComponent,
        TooltipModule,
        CancelBookingModalComponent,
        CreditCardInfoModalComponent,
        ModifyCruiseModalComponent,
        ModifyTimeModalComponent,
    ],
    providers: [ManageService],
})
export class ManageComponent implements UnsavedComponent {
    activatedRoute = inject(ActivatedRoute);
    manageService = inject(ManageService);
    uiState = inject(UIState);

    hasUnsavedChanges$ = this.manageService.hasUnsavedChanges$;
    tourList$: Observable<
        {
            originalBookingDetails: BookingDetails;
            bookingDetails: BookingDetails & {
                bookingDateIsInThePast?: boolean;
            };
            tourDetails: TourInventoryDetails;
            additionalBookingDetails?: AdditionalBookingDetails | undefined;
            pickupLocations: ApiPickupLocationItem[];
            tourTimes: TourTimes[];
            shipList: ShipByTour[];
        }[]
    > = this.manageService.booking$.pipe(
        map((tours) => {
            if (tours && tours.length > 0) {
                // default to 12 am today
                const targetDate = new Date(
                    new Date(new Date().setDate(new Date().getDate())).setHours(
                        0,
                        0,
                        0,
                        0
                    )
                );
                return tours.map((tour) => {
                    return {
                        ...tour,
                        bookingDetails: {
                            ...tour.bookingDetails,
                            bookingDateIsInThePast:
                                targetDate.getTime() -
                                    new Date(
                                        tour.bookingDetails.bookingDate
                                    ).getTime() >
                                0,
                        },
                    };
                });
            }
            return [];
        })
    );
    isActive$ = this.manageService.bookingGeneralInfo$.pipe(
        map((bookingGeneralInfo) => bookingGeneralInfo?.isActive)
    );

    featureFlagState = inject(FeatureFlagState);
    prodAgentFeatures$ = this.featureFlagState.prodFeatures$.pipe(
        map((prodFeatures) => prodFeatures.agent)
    );
    cancelBookingEnabled$ = this.prodAgentFeatures$.pipe(
        map((features) => {
            return features['booking']['pages']['manage']['features'][
                'cancelBooking'
            ];
        })
    );
    modifyBookingEnabled$ = this.prodAgentFeatures$.pipe(
        map((features) => {
            return features['booking']['pages']['manage']['features'][
                'modifyBooking'
            ];
        })
    );
    isLoading$ = this.manageService.isLoading$;

    bookingDateIsInThePast$ = this.tourList$.pipe(
        map((tours) => {
            if (tours && tours.length > 0) {
                return tours.every((tour) => {
                    return tour.bookingDetails.bookingDateIsInThePast === true;
                });
            }
            return false;
        })
    );

    @HostListener('window:beforeunload', ['$event'])
    canDeactivate($event: any): Observable<boolean> | boolean {
        // returning true will navigate without confirmation
        // returning false will show a confirm dialog before navigating away

        if (this.hasUnsavedChanges$.getValue()) {
            $event.returnValue = 'You have unsaved changes';
            return false;
        }
        return true;
    }

    ngOnInit(): void {
        const reservationBookingId =
            this.activatedRoute.snapshot.paramMap.get('id');
        if (reservationBookingId) {
            // this.manageService.hasUnsavedChanges = false;
            this.manageService.getBooking(reservationBookingId);
        }
        this.manageService.init();
    }

    save(): void {
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.agent.manageBooking.modifyBooking
                .title,
            description:
                ConfirmationDialogMessages.agent.manageBooking.modifyBooking
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.agent.manageBooking
                        .modifyBooking.buttons.backToBooking,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.agent.manageBooking
                        .modifyBooking.buttons.saveOrder,
                    onClick: () => {
                        this.manageService.updateBooking();
                    },
                    isPrimary: false,
                },
            ],
        });
    }

    cancel(): void {
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.agent.manageBooking.cancelOrder
                .title,
            description:
                ConfirmationDialogMessages.agent.manageBooking.cancelOrder
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.agent.manageBooking
                        .cancelOrder.buttons.backToBooking,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.agent.manageBooking
                        .cancelOrder.buttons.cancelOrderAnyways,
                    onClick: () => {
                        this.manageService.cancelBooking();
                    },
                    isPrimary: false,
                },
            ],
        });
    }
}
