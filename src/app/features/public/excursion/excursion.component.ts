import { Component, inject } from '@angular/core';
import { takeUntil } from 'rxjs/operators';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { CommonModule, ViewportScroller } from '@angular/common';
import { ExcursionService } from './excursion.service';
import { MetaService } from '@app/core';
import {
    AddConfirmationComponent,
    BookingComponent,
    DescriptionComponent,
    ImageCarouselComponent,
    IncludedExcludedComponent,
    ItineraryComponent,
    PickupDropoffComponent,
    RestrictionsComponent,
    ReviewsComponent,
    FaqComponent,
} from './components';
import { RatingModule } from 'primeng/rating';
import {
    CruiseSearch,
    ErrorDialogMessages,
    NavigationState,
    PortSearch,
    StorageService,
    UIState,
    base64ToObject,
} from '@app/core';
import { WriteReviewComponent } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-excursion',
    templateUrl: './excursion.component.html',
    styleUrls: ['./excursion.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        RatingModule,
        BookingComponent,
        DescriptionComponent,
        IncludedExcludedComponent,
        ImageCarouselComponent,
        ItineraryComponent,
        RestrictionsComponent,
        PickupDropoffComponent,
        ReviewsComponent,
        WriteReviewComponent,
        AddConfirmationComponent,
        FaqComponent,
    ],
    providers: [ExcursionService],
})
export class ExcursionComponent {
    activatedRoute = inject(ActivatedRoute);
    router = inject(Router);
    navigationState = inject(NavigationState);
    excursionService = inject(ExcursionService);
    storageService = inject(StorageService);
    uiState = inject(UIState);
    metaService = inject(MetaService);
    viewportScroller = inject(ViewportScroller);

    tourDetails$ = this.excursionService.tourDetails$;
    tourInventoryDetails$ = this.excursionService.tourInventoryDetails$;
    tourReviews$ = this.excursionService.tourReviews$;
    tourReviewsCount$ = this.excursionService.tourReviewsCount$;
    tourTimes$ = this.excursionService.tourTimes$;

    destroyed$ = new Subject<void>();
    ngOnInit(): void {
        this.activatedRoute.paramMap
            .pipe(takeUntil(this.destroyed$))
            .subscribe((paramMap) => {
                const tourParams = paramMap.get('id');
                if (tourParams) {
                    try {
                        const parsedParams: (PortSearch | CruiseSearch) & {
                            isArrivingByCruise: boolean;
                            tourInventoryId: string;
                        } = base64ToObject(tourParams);
                        if (parsedParams.tourInventoryId) {
                            this.excursionService
                                .loadTourData(
                                    +parsedParams.tourInventoryId,
                                    parsedParams
                                )
                                .then((res) => {
                                    const extras = paramMap.get('extras');
                                    if (extras === 'writereview') {
                                        this.excursionService.writeReview();
                                    }
                                    // Assuming res.tourDetails.shortDescription contains the text
                                    const shortDescription =
                                        res.tourDetails.shortDescription;

                                    // Split the text into sentences
                                    const sentences =
                                        shortDescription.split(/[.!?]/);

                                    // Take the first two sentences
                                    const slicedDescription =
                                        sentences.slice(0, 2).join('.') + '.';

                                    this.metaService.updateTitle(
                                        res.tourDetails.tourName
                                    );
                                    this.metaService.updateDescription(
                                        slicedDescription
                                    );
                                })
                                .catch(() => {
                                    this.displayBlockingError();
                                });
                        }
                    } catch (err) {
                        this.displayBlockingError();
                    }
                } else {
                    this.displayBlockingError();
                }
            });
    }
    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    goToReviewsSection(): void {
        this.viewportScroller.scrollToAnchor('reviews');
    }

    backToExcursions(): void {
        const savedLastSearchParams =
            this.storageService.getItem('lastSearchParams');
        if (savedLastSearchParams) {
            try {
                const parsedSearchParams = JSON.parse(savedLastSearchParams);
                this.router.navigate(['/search'], {
                    queryParams: parsedSearchParams,
                });
            } catch (e) {
                this.router.navigate(['/']);
            }
        } else {
            this.router.navigate(['/']);
        }
    }

    private displayBlockingError(): void {
        this.uiState.openErrorDialog({
            title: ErrorDialogMessages.public.excursion.excursionNotFound.title,
            description:
                ErrorDialogMessages.public.excursion.excursionNotFound
                    .description,
            buttons: [
                {
                    text: ErrorDialogMessages.public.excursion.excursionNotFound
                        .buttons.close,
                    isPrimary: true,
                    onClick: () => {
                        this.backToExcursions();
                    },
                },
            ],
        });
    }
}
