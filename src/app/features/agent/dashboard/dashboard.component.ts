import { Component, OnInit, inject } from '@angular/core';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import {
    BookingStatsComponent,
    HighlightsComponent,
    ReportDatePickerComponent,
    SalesByDayComponent,
    ProductDataComponent,
    SalesByMonthComponent,
} from './components';
import { UIState, debounceTimes } from '@app/core';
import { DashboardService, FilterDate } from './dashboard.service';

@Component({
    standalone: true,
    selector: 'app-dashboard',
    templateUrl: './dashboard.component.html',
    styleUrls: ['../agent-dashboard.scss', './dashboard.component.scss'],
    imports: [
        CommonModule,
        ReportDatePickerComponent,
        ProductDataComponent,
        HighlightsComponent,
        BookingStatsComponent,
        SalesByDayComponent,
        SalesByMonthComponent,
    ],
    providers: [DashboardService],
})
export class DashboardComponent implements OnInit {
    uiState = inject(UIState);
    dashboardService = inject(DashboardService);

    dashboardData$ = this.dashboardService.dashboardData$;
    isLoading$ = this.dashboardService.isLoading$;

    // Top level data filtering
    startDate = this.dashboardService.filters$.getValue().startDate;
    endDate = this.dashboardService.filters$.getValue().endDate;
    filterValue = this.dashboardService.filters$.getValue().filterDate;

    // Todays date and week/previous week
    previousWeekStartDate = new Date();
    previousWeekEndDate = new Date();
    currentWeekStartDate = new Date();
    currentWeekEndDate = new Date();

    // Previous months
    previousYearStartDate = new Date();
    previousYearEndDate = new Date();
    currentYearStartDate = new Date();
    currentYearEndDate = new Date();

    private readonly isDestroyed$ = new Subject<void>();

    ngOnInit() {
        this.uiState.showLoadingIndicator();
        this.setupDates();
        this.dashboardService.filters$
            .pipe(
                debounceTime(debounceTimes.filterDebounce),
                takeUntil(this.isDestroyed$)
            )
            .subscribe((filters) => {
                this.loadDashboard({
                    startDate: filters.startDate,
                    endDate: filters.endDate,
                    isBookingDateSearch: filters.filterDate === 'bookingDate',
                });
            });
    }
    ngOnDestroy(): void {
        this.isDestroyed$.next(undefined);
        this.isDestroyed$.complete();
    }

    filterValueChange(result: FilterDate) {
        this.dashboardService.updateFilterDate(result);
    }

    endDateChange(value: Date) {
        this.dashboardService.updateEndDate(value);
    }

    startDateChange(value: Date) {
        this.dashboardService.updateStartDate(value);
    }

    loadDashboard(config: {
        startDate: Date;
        endDate: Date;
        isBookingDateSearch: boolean;
    }): void {
        this.dashboardService.loadDashboardData({
            startDate: config.startDate,
            endDate: config.endDate,
            previousWeekStartDate: this.previousWeekStartDate,
            previousWeekEndDate: this.previousWeekEndDate,
            currentWeekStartDate: this.currentWeekStartDate,
            currentWeekEndDate: this.currentWeekEndDate,
            previousYearStartDate: this.previousYearStartDate,
            previousYearEndDate: this.previousYearEndDate,
            currentYearStartDate: this.currentYearStartDate,
            currentYearEndDate: this.currentYearEndDate,
            isBookingDateSearch: config.isBookingDateSearch,
        });
    }

    setupDates(): void {
        const todaysDate = new Date(); // Can change this for testing data "6/1/2022", empty constructor is today's date
        // this is last 7 days
        this.previousWeekStartDate = new Date(
            todaysDate.getFullYear(),
            todaysDate.getMonth(),
            todaysDate.getDate() - 13
        );
        this.previousWeekEndDate = new Date(
            this.previousWeekStartDate.getFullYear(),
            this.previousWeekStartDate.getMonth(),
            this.previousWeekStartDate.getDate() + 6
        );
        this.currentWeekStartDate = new Date(
            todaysDate.getFullYear(),
            todaysDate.getMonth(),
            todaysDate.getDate() - 6
        );
        this.currentWeekEndDate = new Date(
            this.currentWeekStartDate.getFullYear(),
            this.currentWeekStartDate.getMonth(),
            this.currentWeekStartDate.getDate() + 6
        );
        this.previousYearStartDate = new Date(
            todaysDate.getFullYear(),
            todaysDate.getMonth() - 24,
            todaysDate.getDate() + 1
        );
        this.previousYearEndDate = new Date(
            this.previousYearStartDate.getFullYear(),
            this.previousYearStartDate.getMonth() + 12,
            this.previousYearStartDate.getDate() - 1
        );
        this.currentYearStartDate = new Date(
            todaysDate.getFullYear(),
            todaysDate.getMonth() - 12,
            todaysDate.getDate() + 1
        );
        this.currentYearEndDate = new Date(
            this.currentYearStartDate.getFullYear(),
            this.currentYearStartDate.getMonth() + 12,
            this.currentYearStartDate.getDate() - 1
        );
    }
}
