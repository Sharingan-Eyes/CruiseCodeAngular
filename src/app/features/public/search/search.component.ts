import { Component, inject } from '@angular/core';
import {
    Itinerary,
    SearchCruiseState,
    SearchPortState,
    ApiTourInventoryService,
    objectToBase64,
    TourInventory,
    CruiseSearch,
    PortSearch,
    debounceTimes,
    UIState,
    ErrorDialogMessages,
} from '@app/core';
import { debounceTime, map, takeUntil } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { SearchToursComponent } from '../shared';
import { ActivatedRoute } from '@angular/router';
import {
    BehaviorSubject,
    Observable,
    Subject,
    combineLatest,
    lastValueFrom,
} from 'rxjs';
import {
    CruiseItineraryComponent,
    TourInventoryListComponent,
} from './components';
import { SearchService } from './search.service';
import { ButtonModule } from 'primeng/button';
import { SidebarModule } from 'primeng/sidebar';

export interface CruiseSearchParams {
    shipCompanyId: string;
    shipId: string;
    refId: string;
}

export interface PortSearchParams {
    region: string;
    port: string;
    date: string;
}

interface TourInventoryExt extends TourInventory {
    isArrivingByCruise: boolean;
    link: string;
}

@Component({
    standalone: true,
    selector: 'app-search',
    templateUrl: './search.component.html',
    styleUrls: ['./search.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        ToastModule,
        SidebarModule,
        SearchToursComponent,
        CruiseItineraryComponent,
        TourInventoryListComponent,
    ],
    providers: [SearchService],
})
export class SearchComponent {
    activatedRoute = inject(ActivatedRoute);

    searchService = inject(SearchService);
    uiState = inject(UIState);
    searchCruiseState = inject(SearchCruiseState);
    searchPortState = inject(SearchPortState);
    tourInventoryService = inject(ApiTourInventoryService);

    shipName$ = new BehaviorSubject<string>('');
    selectedItinerary$ = this.searchService.selectedItinerary$;

    currentCruiseSearch$ = new BehaviorSubject<CruiseSearch | undefined>(
        undefined
    );
    currentPortSearch$ = new BehaviorSubject<PortSearch | undefined>(undefined);
    isCruise$ = new BehaviorSubject<boolean>(true);
    itinerariesDrawerIsOpen = false;
    searchDrawerIsOpen = false;

    tours$: Observable<TourInventoryExt[]> = combineLatest([
        this.searchService.tours$,
        this.selectedItinerary$,
        this.currentCruiseSearch$,
        this.currentPortSearch$,
    ]).pipe(
        debounceTime(debounceTimes.baseDebounce),
        map(
            ([
                tours,
                selectedItinerary,
                cruiseSearch,
                portSearch,
            ]): TourInventoryExt[] => {
                if (!cruiseSearch && !portSearch) {
                    return [];
                }
                if (!tours || tours.length === 0) {
                    return [];
                }
                if (selectedItinerary) {
                    const departureDate =
                        selectedItinerary.departureDate?.replace(/T.*/, '');
                    tours = tours.filter((tour) => {
                        return (
                            tour.tourInventoryDate?.replace(/T.*/, '') ===
                            departureDate
                        );
                    });
                }
                return tours.map((tour): TourInventoryExt => {
                    if (cruiseSearch) {
                        return {
                            ...tour,
                            isArrivingByCruise: true,
                            link: objectToBase64<
                                CruiseSearch & {
                                    isArrivingByCruise: boolean;
                                    tourInventoryId: number;
                                }
                            >({
                                ...cruiseSearch,
                                isArrivingByCruise: true,
                                tourInventoryId: tour.tourInventoryID,
                            }),
                        };
                    } else if (portSearch) {
                        return {
                            ...tour,
                            isArrivingByCruise: false,
                            link: objectToBase64<
                                PortSearch & {
                                    isArrivingByCruise: boolean;
                                    tourInventoryId: number;
                                }
                            >({
                                ...portSearch,
                                isArrivingByCruise: false,
                                tourInventoryId: tour.tourInventoryID,
                            }),
                        };
                    }
                    // default (should never happen)
                    return {
                        ...tour,
                        isArrivingByCruise: true,
                        link: tour.tourInventoryID.toString(),
                    };
                });
            }
        )
    );
    itineraries$ = new BehaviorSubject<Itinerary[]>([]);
    destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.activatedRoute.queryParams
            .pipe(takeUntil(this.destroyed$))
            .subscribe((res) => {
                this.itineraries$.next([]);
                if ('refId' in res) {
                    const searchParams = res as CruiseSearchParams;
                    this.searchService.saveLastSearchParams(searchParams);
                    this.currentPortSearch$.next(undefined);
                    this.currentCruiseSearch$.next({
                        shipCompanyId: +searchParams.shipCompanyId,
                        shipId: +searchParams.shipId,
                        refId: searchParams.refId,
                    });
                    this.getToursByCruise(searchParams);
                    this.getCruiseItineraries(searchParams);
                    this.getShipName(searchParams);
                    this.isCruise$.next(true);
                } else if ('port' in res) {
                    const searchParams = res as PortSearchParams;
                    this.searchService.saveLastSearchParams(searchParams);
                    this.getToursByPort(searchParams);
                    this.currentCruiseSearch$.next(undefined);
                    this.currentPortSearch$.next({
                        region: searchParams.region,
                        port: searchParams.port,
                        date: searchParams.date,
                    });
                    this.isCruise$.next(false);
                }
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    getToursByCruise(searchParams: CruiseSearchParams): void {
        this.searchService.getToursByCruise(
            +searchParams.shipCompanyId,
            +searchParams.shipId,
            searchParams.refId
        );
    }

    getCruiseItineraries(searchParams: CruiseSearchParams): void {
        lastValueFrom(
            this.tourInventoryService.getShipItineraryDatesByRefId(
                searchParams.refId
            )
        )
            .then((res) => {
                this.itineraries$.next(res.data);
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.public.search.getCruiseItineraries
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.public.search
                                  .getCruiseItineraries.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.public.search
                                .getCruiseItineraries.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });

                this.itineraries$.next([]);
            });
    }

    getShipName(searchParams: CruiseSearchParams): void {
        this.searchCruiseState
            .getShipName(+searchParams.shipCompanyId, +searchParams.shipId)
            .then((shipName) => {
                this.shipName$.next(shipName || '');
            })
            .catch(() => {
                this.shipName$.next('');
            });
    }

    getToursByPort(searchParams: PortSearchParams): void {
        this.searchPortState
            .getPortId(searchParams.region, searchParams.port)
            .then((portId) => {
                if (portId) {
                    this.searchService.getToursByPort(
                        portId,
                        searchParams.date
                    );
                }
            })
            .catch(() => {
                // catch error
            });
    }

    onSelectItinerary(itinerary: Itinerary): void {
        const shipCompanyId =
            this.currentCruiseSearch$.getValue()?.shipCompanyId;
        const shipId = this.currentCruiseSearch$.getValue()?.shipId;
        if (shipCompanyId && shipId && itinerary.refId) {
            this.searchService.selectItinerary(
                shipCompanyId,
                shipId,
                itinerary
            );
        }
    }

    clearSelectedItinerary(): void {
        this.searchService.resetSelectedItinerary();
    }

    openItinerariesDrawer(): void {
        this.itinerariesDrawerIsOpen = true;
    }

    openSearchDrawer(): void {
        this.searchDrawerIsOpen = true;
    }
}
