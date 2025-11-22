import { Injectable, inject } from '@angular/core';
import {
    AgentCompanyDashboardBookingStats,
    AgentProfileState,
    ApiAgentService,
    UIState,
    ErrorDialogMessages,
} from '@app/core';
import {
    BehaviorSubject,
    filter,
    forkJoin,
    lastValueFrom,
    map,
    switchMap,
    take,
} from 'rxjs';
import {
    ChartData,
    formatSalesByDayAverageChartData,
    formatSalesByDayChartData,
    formatSalesByMonthAverageChartData,
    formatSalesByMonthChartData,
    formatSalesData,
} from './utils';

export type FilterDate = 'bookingDate' | 'purchaseDate';
export type FilterValue = 'sales' | 'passengers';
interface SalesDataByDay extends ChartData {
    filterValue: FilterValue;
}
interface SaleDataByMonth extends ChartData {
    filterValue: FilterValue;
}

interface DashboardData {
    highlights: {
        sales: number;
        guests: number;
        avgSales: number;
        bookings: number;
    };
    bookingStats: AgentCompanyDashboardBookingStats;
    salesByDay: SalesDataByDay;
    salesByMonth: SaleDataByMonth;
    tourSalesByProduct: ChartData | undefined;
}
@Injectable()
export class DashboardService {
    agentService = inject(ApiAgentService);
    agentProfileState = inject(AgentProfileState);
    uiState = inject(UIState);

    dashboardData$ = new BehaviorSubject<DashboardData | undefined>(undefined);
    filters$ = new BehaviorSubject<{
        filterDate: FilterDate;
        startDate: Date;
        endDate: Date;
    }>({
        filterDate: 'bookingDate',
        // Default to the current year full
        startDate: new Date('01/01/' + new Date().getFullYear()),
        endDate: new Date('12/31/' + new Date().getFullYear()),
    });
    isLoading$ = new BehaviorSubject<boolean>(false);

    loadDashboardData(config: {
        startDate: Date;
        endDate: Date;
        previousWeekStartDate: Date;
        previousWeekEndDate: Date;
        currentWeekStartDate: Date;
        currentWeekEndDate: Date;
        previousYearStartDate: Date;
        previousYearEndDate: Date;
        currentYearStartDate: Date;
        currentYearEndDate: Date;
        isBookingDateSearch: boolean;
    }) {
        this.isLoading$.next(true);
        return lastValueFrom(
            // wait for agent profile is loaded
            this.agentProfileState.agentProfile$.pipe(
                filter((agent) => !!agent && agent?.partnerId != null),
                take(1),
                switchMap(() => {
                    const partnerId = this.agentProfileState.getPartnerId();
                    return forkJoin([
                        this.agentService
                            .getAgentCompanyDashboardGeneralSummary(
                                partnerId,
                                config.startDate.toDateString(),
                                config.endDate.toDateString(),
                                config.isBookingDateSearch
                            )
                            .pipe(map((res) => res.data)),
                        this.agentService
                            .getAgentCompanyDashboardBookingStats(
                                partnerId,
                                config.startDate.toDateString(),
                                config.endDate.toDateString(),
                                config.isBookingDateSearch
                            )
                            .pipe(map((res) => res.data)),
                        this.agentService
                            .getAgentCompanyDashboardTourSalesByProduct(
                                partnerId,
                                config.startDate.toDateString(),
                                config.endDate.toDateString(),
                                config.isBookingDateSearch
                            )
                            .pipe(map((res) => res.data)),
                        this.getSalesByDayData({
                            previousWeekStartDate: config.previousWeekStartDate,
                            previousWeekEndDate: config.previousWeekEndDate,
                            currentWeekStartDate: config.currentWeekStartDate,
                            currentWeekEndDate: config.currentWeekEndDate,
                            startDate: config.startDate,
                            endDate: config.endDate,
                            isBookingDateSearch: config.isBookingDateSearch,
                            salesByDayFilterValue: 'sales',
                        }),
                        this.getSalesByMonthData({
                            previousYearStartDate: config.previousYearStartDate,
                            previousYearEndDate: config.previousYearEndDate,
                            currentYearStartDate: config.currentYearStartDate,
                            currentYearEndDate: config.currentYearEndDate,
                            startDate: config.startDate,
                            endDate: config.endDate,
                            isBookingDateSearch: config.isBookingDateSearch,
                            salesByMonthFilterValue: 'sales',
                        }),
                    ]).pipe(
                        map(
                            ([
                                generalSummary,
                                bookingStats,
                                tourSalesByProduct,
                                salesByDay,
                                salesByMonth,
                            ]) => {
                                return {
                                    highlights: {
                                        sales: generalSummary?.sales || 0,
                                        guests: generalSummary?.guests || 0,
                                        avgSales:
                                            generalSummary?.averageSales || 0,
                                        bookings: generalSummary?.bookings || 0,
                                    },
                                    bookingStats,
                                    salesByDay,
                                    salesByMonth,
                                    tourSalesByProduct:
                                        formatSalesData(tourSalesByProduct),
                                };
                            }
                        )
                    );
                })
            )
        )
            .then((res) => {
                this.isLoading$.next(false);
                this.uiState.hideLoadingIndicator();
                this.dashboardData$.next(res);
                return Promise.resolve(res);
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.dashboard.loadDashboardData
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.dashboard
                                  .loadDashboardData.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.dashboard
                                .loadDashboardData.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });

                this.isLoading$.next(false);
                return Promise.reject(error);
            });
    }

    getSalesByDayData(config: {
        previousWeekStartDate: Date;
        previousWeekEndDate: Date;
        currentWeekStartDate: Date;
        currentWeekEndDate: Date;
        startDate: Date;
        endDate: Date;
        isBookingDateSearch: boolean;
        salesByDayFilterValue: 'sales' | 'passengers';
    }) {
        return forkJoin([
            // previous week
            this.agentService
                .getAgentCompanyDashboardSalesByDay(
                    this.agentProfileState.getPartnerId(),
                    config.previousWeekStartDate.toDateString(),
                    config.previousWeekEndDate.toDateString(),
                    config.isBookingDateSearch
                )
                .pipe(
                    map((res) =>
                        res.data ? formatSalesByDayChartData(res.data) : []
                    )
                ),
            // current week
            this.agentService
                .getAgentCompanyDashboardSalesByDay(
                    this.agentProfileState.getPartnerId(),
                    config.currentWeekStartDate.toDateString(),
                    config.currentWeekEndDate.toDateString(),
                    config.isBookingDateSearch
                )
                .pipe(
                    map((res) =>
                        res.data ? formatSalesByDayChartData(res.data) : []
                    )
                ),
            // average ?
            this.agentService
                .getAgentCompanyDashboardSalesByDay(
                    this.agentProfileState.getPartnerId(),
                    config.startDate.toDateString(),
                    config.endDate.toDateString(),
                    config.isBookingDateSearch
                )
                .pipe(
                    map((res) =>
                        res.data
                            ? formatSalesByDayAverageChartData(
                                  res.data,
                                  config.startDate,
                                  config.endDate
                              )
                            : []
                    )
                ),
        ]).pipe(
            map(([previousWeek, currentWeek, average]) => {
                const parsingXAxisKey = 'day';
                const parsingYAxisKey =
                    config.salesByDayFilterValue == 'sales'
                        ? 'sales.value'
                        : 'passengers.value';
                const labelVal =
                    config.salesByDayFilterValue == 'sales'
                        ? 'Average Sales'
                        : 'Average Passengers';
                const labelValCurrentWeek =
                    config.salesByDayFilterValue == 'sales'
                        ? 'Current Week Sales'
                        : 'Current Week Passengers';
                const labelValPreviousWeek =
                    config.salesByDayFilterValue == 'sales'
                        ? 'Previous Week Sales'
                        : 'Previous Week Passengers';
                return {
                    filterValue: config.salesByDayFilterValue,
                    labels: [
                        'Sunday',
                        'Monday',
                        'Tuesday',
                        'Wednesday',
                        'Thursday',
                        'Friday',
                        'Saturday',
                    ],
                    datasets: [
                        {
                            label: labelVal,
                            data: average,
                            parsing: {
                                xAxisKey: parsingXAxisKey,
                                yAxisKey: parsingYAxisKey,
                            },
                            borderWidth: 1,
                        },
                        {
                            label: labelValPreviousWeek,
                            data: previousWeek,
                            parsing: {
                                xAxisKey: parsingXAxisKey,
                                yAxisKey: parsingYAxisKey,
                            },
                            borderWidth: 1,
                        },
                        {
                            label: labelValCurrentWeek,
                            data: currentWeek,
                            parsing: {
                                xAxisKey: parsingXAxisKey,
                                yAxisKey: parsingYAxisKey,
                            },
                            borderWidth: 1,
                        },
                    ],
                };
            })
        );
    }

    getSalesByMonthData(config: {
        previousYearStartDate: Date;
        previousYearEndDate: Date;
        currentYearStartDate: Date;
        currentYearEndDate: Date;
        startDate: Date;
        endDate: Date;
        isBookingDateSearch: boolean;
        salesByMonthFilterValue: 'sales' | 'passengers';
    }) {
        return forkJoin([
            // previous year
            this.agentService
                .getAgentCompanyDashboardSalesByMonth(
                    this.agentProfileState.getPartnerId(),
                    config.previousYearStartDate.toDateString(),
                    config.previousYearEndDate.toDateString(),
                    config.isBookingDateSearch
                )
                .pipe(
                    map((res) =>
                        res.data ? formatSalesByMonthChartData(res.data) : []
                    )
                ),
            // current year
            this.agentService
                .getAgentCompanyDashboardSalesByMonth(
                    this.agentProfileState.getPartnerId(),
                    config.currentYearStartDate.toDateString(),
                    config.currentYearEndDate.toDateString(),
                    config.isBookingDateSearch
                )
                .pipe(
                    map((res) =>
                        res.data ? formatSalesByMonthChartData(res.data) : []
                    )
                ),
            // average ?
            this.agentService
                .getAgentCompanyDashboardSalesByMonth(
                    this.agentProfileState.getPartnerId(),
                    config.startDate.toDateString(),
                    config.endDate.toDateString(),
                    config.isBookingDateSearch
                )
                .pipe(
                    map((res) =>
                        res.data
                            ? formatSalesByMonthAverageChartData(
                                  res.data,
                                  config.startDate,
                                  config.endDate
                              )
                            : []
                    )
                ),
        ]).pipe(
            map(([previousYear, currentYear, average]) => {
                const parsingXAxisKey = 'month';
                const parsingYAxisKey =
                    config.salesByMonthFilterValue == 'sales'
                        ? 'sales.value'
                        : 'passengers.value';
                const labelVal =
                    config.salesByMonthFilterValue == 'sales'
                        ? 'Average Sales'
                        : 'Average Passengers';
                const labelValCurrentYear =
                    config.salesByMonthFilterValue == 'sales'
                        ? 'Current Year Sales'
                        : 'Current Year Passengers';
                const labelValPreviousYear =
                    config.salesByMonthFilterValue == 'sales'
                        ? 'Previous Year Sales'
                        : 'Previous Year Passengers';
                return {
                    filterValue: config.salesByMonthFilterValue,
                    labels: [
                        'January',
                        'February',
                        'March',
                        'April',
                        'May',
                        'June',
                        'July',
                        'August',
                        'September',
                        'October',
                        'November',
                        'December',
                    ],
                    datasets: [
                        {
                            label: labelVal,
                            data: average,
                            parsing: {
                                xAxisKey: parsingXAxisKey,
                                yAxisKey: parsingYAxisKey,
                            },
                            borderWidth: 1,
                        },
                        {
                            label: labelValPreviousYear,
                            data: previousYear,
                            parsing: {
                                xAxisKey: parsingXAxisKey,
                                yAxisKey: parsingYAxisKey,
                            },
                            borderWidth: 1,
                        },
                        {
                            label: labelValCurrentYear,
                            data: currentYear,
                            parsing: {
                                xAxisKey: parsingXAxisKey,
                                yAxisKey: parsingYAxisKey,
                            },
                            borderWidth: 1,
                        },
                    ],
                };
            })
        );
    }

    updateFilterDate(filterDate: FilterDate): void {
        this.filters$.next({
            ...this.filters$.getValue(),
            filterDate: filterDate,
        });
    }

    updateStartDate(startDate: Date): void {
        this.filters$.next({
            ...this.filters$.getValue(),
            startDate: startDate,
        });
    }

    updateEndDate(endDate: Date): void {
        this.filters$.next({
            ...this.filters$.getValue(),
            endDate: endDate,
        });
    }
}
