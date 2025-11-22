import {
    Component,
    EventEmitter,
    Input,
    Output,
    ViewEncapsulation,
    inject,
} from '@angular/core';
import {
    ReactiveFormsModule,
    FormGroup,
    FormControl,
    Validators,
} from '@angular/forms';
import {
    SearchCruiseState,
    Ship,
    ShipCompany,
    ApiTourInventoryService,
    CruiseSearch,
    CruiseDate,
} from '@app/core';
import { BehaviorSubject, Subject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { Router, RouterModule } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-cruise-search',
    templateUrl: './cruise-search.component.html',
    styleUrls: ['../search-tours-common.scss'],
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterModule,
        ButtonModule,
        DropdownModule,
    ],
})
export class CruiseSearchComponent {
    @Input() set currentSearch(value: CruiseSearch | undefined | null) {
        if (value) {
            Promise.all([
                this.searchCruiseState.getShipCompanyName(value.shipCompanyId),
                this.searchCruiseState.getShipName(
                    value.shipCompanyId,
                    value.shipId
                ),
            ]).then(([shipCompanyName, shipName]) => {
                if (shipCompanyName && shipName) {
                    this.searchCruiseState
                        .getCruiseDate(shipCompanyName, shipName, value.refId)
                        .then((cruiseDate) => {
                            this.cruiseFormGroup.patchValue({
                                cruiseLine: shipCompanyName,
                                ship: shipName,
                                date: cruiseDate,
                            });
                        });
                }
            });
        }
    }
    @Output() toggleSearchMode = new EventEmitter<void>();

    router = inject(Router);
    tourInventoryService = inject(ApiTourInventoryService);

    searchCruiseState = inject(SearchCruiseState);

    cruiseLines$ = new BehaviorSubject<ShipCompany[]>([]);
    cruiseShips$ = new BehaviorSubject<Ship[]>([]);
    cruiseDates$ = new BehaviorSubject<CruiseDate[]>([]);

    isDestroyed$ = new Subject<void>();

    cruiseFormGroup = new FormGroup({
        cruiseLine: new FormControl('', {
            nonNullable: true,
            validators: Validators.required,
        }),
        ship: new FormControl('', {
            nonNullable: true,
            validators: Validators.required,
        }),
        date: new FormControl('', {
            nonNullable: true,
            validators: Validators.required,
        }),
    });
    isLoading$ = new BehaviorSubject<{
        cruiseLines: boolean;
        ships: boolean;
        date: boolean;
    }>({
        cruiseLines: false,
        ships: false,
        date: false,
    });

    ngOnInit(): void {
        this.setupCruiseFormListeners();
    }

    ngOnDestroy(): void {
        this.isDestroyed$.next(undefined);
        this.isDestroyed$.complete();
    }

    switchToPortSearch(): void {
        this.toggleSearchMode.emit();
    }

    getShipCompanyList(): void {
        this.updateIsLoading('cruiseLines', true);
        this.searchCruiseState
            .getCruiseLines()
            .then((res) => {
                this.cruiseLines$.next(res);
            })
            .finally(() => {
                this.updateIsLoading('cruiseLines', false);
            });
    }

    getShipLists(shipCompanyName: string) {
        const shipCompanyId = this.cruiseLines$
            .getValue()
            .find(
                (cruiseLine) => cruiseLine.shipCompanyName === shipCompanyName
            )?.shipCompanyId;
        if (shipCompanyId) {
            this.updateIsLoading('ships', true);
            this.searchCruiseState
                .getShipList(shipCompanyId)
                .then((res) => {
                    this.cruiseShips$.next(res);
                })
                .finally(() => {
                    this.updateIsLoading('ships', false);
                });
        }
    }

    getShipItineraryDates(shipCompanyName: string, shipName: string): void {
        this.updateIsLoading('date', true);
        this.searchCruiseState
            .getShipItineraryDates(shipCompanyName, shipName)
            .then((res) => {
                this.cruiseDates$.next(res);
            })
            .finally(() => {
                this.updateIsLoading('date', false);
            });
    }

    private setupCruiseFormListeners(): void {
        this.getShipCompanyList();

        this.cruiseFormGroup.controls.cruiseLine.valueChanges.subscribe(
            (selectedCruiseLine) => {
                this.cruiseShips$.next([]);
                this.cruiseDates$.next([]);
                if (selectedCruiseLine) {
                    this.getShipLists(selectedCruiseLine);
                }
            }
        );
        this.cruiseFormGroup.controls.ship.valueChanges.subscribe(
            (selectedShip) => {
                this.cruiseDates$.next([]);
                const selectedCruiseLine =
                    this.cruiseFormGroup.controls.cruiseLine.value;
                if (selectedCruiseLine && selectedShip) {
                    this.getShipItineraryDates(
                        selectedCruiseLine,
                        selectedShip
                    );
                }
            }
        );

        this.cruiseFormGroup.controls.date.valueChanges.subscribe((value) => {
            if (!value) {
                // hold off on searching until we have everything we need
                return;
            }
            const cruiseDetails = this.cruiseFormGroup.getRawValue();
            const shipCompanyId = this.cruiseLines$
                .getValue()
                .find(
                    (cruiseLine) =>
                        cruiseLine.shipCompanyName === cruiseDetails.cruiseLine
                )?.shipCompanyId;
            const shipId = this.cruiseShips$
                .getValue()
                .find(
                    (cruiseShip) => cruiseShip.shipName === cruiseDetails.ship
                )?.shipId;
            if (!shipCompanyId || !shipId) {
                return;
            }
            this.search(
                shipCompanyId,
                shipId,
                this.cruiseDates$
                    .getValue()
                    .find(
                        (cruiseDate) =>
                            cruiseDate.cruiseStartsInString ===
                            cruiseDetails.date
                    )?.refID || ''
            );
        });
    }

    private search(shipCompanyId: number, shipId: number, refId: string): void {
        this.router.navigate(['/search'], {
            queryParams: {
                shipCompanyId,
                shipId,
                refId,
            },
        });
    }

    private updateIsLoading(
        key: 'cruiseLines' | 'ships' | 'date',
        isLoading: boolean
    ): void {
        this.isLoading$.next({
            ...this.isLoading$.getValue(),
            [key]: isLoading,
        });
    }
}
