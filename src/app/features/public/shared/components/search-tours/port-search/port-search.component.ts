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
import { CommonModule } from '@angular/common';
import { BehaviorSubject, Subject } from 'rxjs';
import { Router, RouterModule } from '@angular/router';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { Port, PortSearch, Region, SearchPortState } from '@app/core';
import { CalendarModule } from 'primeng/calendar';

@Component({
    standalone: true,
    selector: 'app-port-search',
    templateUrl: './port-search.component.html',
    styleUrls: ['../search-tours-common.scss'],
    encapsulation: ViewEncapsulation.None,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        RouterModule,
        ButtonModule,
        CalendarModule,
        DropdownModule,
    ],
})
export class PortSearchComponent {
    @Input() set currentSearch(value: PortSearch | undefined | null) {
        if (value) {
            this.searchPortState
                .getPortId(value.region, value.port)
                .then((portId) => {
                    this.portFormGroup.patchValue({
                        region: value.region,
                        port: value.port,
                        date: new Date(
                            new Date(value.date).setHours(0, 0, 0, 0)
                        ),
                    });
                });
        }
    }
    @Output() toggleSearchMode = new EventEmitter<void>();

    router = inject(Router);
    searchPortState = inject(SearchPortState);

    regions$ = new BehaviorSubject<Region[]>([]);
    ports$ = new BehaviorSubject<Port[]>([]);
    cruiseDates$ = new BehaviorSubject<{
        min: Date;
        max: Date;
        disabled: Date[];
    }>({
        min: new Date(),
        max: new Date(),
        disabled: [],
    });

    isDestroyed$ = new Subject<void>();

    portFormGroup = new FormGroup({
        region: new FormControl('', {
            nonNullable: true,
            validators: Validators.required,
        }),
        port: new FormControl('', {
            nonNullable: true,
            validators: Validators.required,
        }),
        date: new FormControl<null | Date>(null, {
            nonNullable: true,
            validators: Validators.required,
        }),
    });

    isLoading$ = new BehaviorSubject<{
        region: boolean;
        port: boolean;
        date: boolean;
    }>({
        region: false,
        port: false,
        date: false,
    });

    ngOnInit(): void {
        this.setupPortFormListeners();
    }

    ngOnDestroy(): void {
        this.isDestroyed$.next(undefined);
        this.isDestroyed$.complete();
    }

    switchToCruiseSearch(): void {
        this.toggleSearchMode.emit();
    }

    getRegionList(): void {
        this.updateIsLoading('region', true);
        this.searchPortState
            .getRegions()
            .then((regions) => {
                this.regions$.next(regions);
            })
            .finally(() => {
                this.updateIsLoading('region', false);
            });
    }

    getPortList(regionName: string) {
        if (regionName) {
            this.updateIsLoading('port', true);
            this.searchPortState
                .getPortList(regionName)
                .then((ports) => {
                    this.ports$.next(ports);
                })
                .finally(() => {
                    this.updateIsLoading('port', false);
                });
        }
    }

    getShipItineraryDates(selectedPort: string): void {
        if (selectedPort) {
            this.updateIsLoading('date', true);
            this.searchPortState
                .getShipItineraryDates(selectedPort)
                .then((dates) => {
                    if (dates && dates.length > 0) {
                        const minDate = new Date(dates[0].tour_inventory_date);
                        const maxDate = new Date(
                            dates[dates.length - 1].tour_inventory_date
                        );
                        const missing = this.findMissingDates(
                            dates,
                            minDate,
                            maxDate
                        );
                        this.cruiseDates$.next({
                            min: minDate,
                            max: maxDate,
                            disabled: missing,
                        });
                    } else {
                        const currentDate = new Date();
                        this.cruiseDates$.next({
                            min: currentDate,
                            max: currentDate,
                            disabled: [],
                        });
                    }
                })
                .finally(() => {
                    this.updateIsLoading('date', false);
                });
        }
    }

    // Find the dates that do not have inventory
    findMissingDates(
        dates: { tour_inventory_date: string }[],
        minDate: Date,
        maxDate: Date
    ): Date[] {
        const allDates = [];
        const disabledDates = [];

        for (const date of dates) {
            const tourDate = new Date(date.tour_inventory_date);
            allDates.push(tourDate);
            if (tourDate < minDate || tourDate > maxDate) {
                disabledDates.push(tourDate);
            }
        }

        const missingDates = [];
        const currentDate = new Date(minDate);
        while (currentDate <= maxDate) {
            if (
                !allDates.some(
                    (date) => date.getTime() === currentDate.getTime()
                )
            ) {
                missingDates.push(new Date(currentDate));
            }
            currentDate.setDate(currentDate.getDate() + 1);
        }

        return disabledDates.concat(missingDates);
    }

    private setupPortFormListeners(): void {
        this.getRegionList();

        this.portFormGroup.controls.region.valueChanges.subscribe(
            (selectedRegion) => {
                this.ports$.next([]);
                this.portFormGroup.patchValue({
                    date: null,
                });
                this.cruiseDates$.next({
                    min: new Date(),
                    max: new Date(),
                    disabled: [],
                });
                if (selectedRegion) {
                    this.getPortList(selectedRegion);
                }
            }
        );
        this.portFormGroup.controls.port.valueChanges.subscribe(
            (selectedPort) => {
                this.cruiseDates$.next({
                    min: new Date(),
                    max: new Date(),
                    disabled: [],
                });
                this.portFormGroup.patchValue({
                    date: null,
                });
                if (selectedPort) {
                    this.getShipItineraryDates(selectedPort);
                }
            }
        );

        this.portFormGroup.controls.date.valueChanges.subscribe(() => {
            const portDetails = this.portFormGroup.getRawValue();
            const selectedDate = portDetails.date;
            if (portDetails.region == '' || portDetails.port == '') {
                return;
            }
            if (selectedDate != null) {
                const portDate = new Date(
                    new Date(selectedDate).setHours(0, 0, 0, 0)
                ).toISOString();
                this.search(portDetails.region, portDetails.port, portDate);
            }
        });
    }

    private search(region: string, port: string, date: string): void {
        this.router.navigate(['/search'], {
            queryParams: {
                region,
                port,
                date,
            },
        });
    }

    private updateIsLoading(
        key: 'region' | 'port' | 'date',
        isLoading: boolean
    ): void {
        this.isLoading$.next({
            ...this.isLoading$.getValue(),
            [key]: isLoading,
        });
    }
}
