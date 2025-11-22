import {
    AgentCompanyDashboardSalesByDay,
    AgentCompanyDashboardSalesByMonth,
    AgentCompanyDashboardTourSalesByProduct,
} from '@app/core';
import { ChartData as ChartJsChartData, ChartType } from 'chart.js/auto';

export interface ChartData extends ChartJsChartData<ChartType, any> {
    filterValue?: string;
}
const dayMapping: { [key: string]: string } = {
    Sun: 'Sunday',
    Mon: 'Monday',
    Tue: 'Tuesday',
    Wed: 'Wednesday',
    Thu: 'Thursday',
    Fri: 'Friday',
    Sat: 'Saturday',
};

const dayMappingInts: { [key: number]: string } = {
    0: 'Sunday',
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
};

const monthMappingInts: { [key: number]: string } = {
    0: 'January',
    1: 'February',
    2: 'March',
    3: 'April',
    4: 'May',
    5: 'June',
    6: 'July',
    7: 'August',
    8: 'September',
    9: 'October',
    10: 'November',
    11: 'December',
};

export function formatSalesByDayAverageChartData(
    data: AgentCompanyDashboardSalesByDay[],
    startDate: Date,
    endDate: Date
) {
    if (data != null) {
        const dayCounts = getDayCounts(startDate, endDate);
        const chartData = data.map((element) => {
            const dayName = dayMapping[element.dayName];
            const dayCount = dayCounts[dayName];
            let salesAmount = element.bookingAmount / dayCount;
            let passengerCount = element.bookingPassengerCount / dayCount;

            // Round the numbers for display
            salesAmount =
                Math.round((salesAmount + Number.EPSILON) * 100) / 100;
            passengerCount =
                Math.round((passengerCount + Number.EPSILON) * 100) / 100;

            return {
                day: dayName,
                sales: {
                    label: 'Sales',
                    value: salesAmount,
                },
                passengers: {
                    label: 'Passengers',
                    value: passengerCount,
                },
            };
        });
        return chartData;
    }
    return [];
}

export function formatSalesByDayChartData(
    data: AgentCompanyDashboardSalesByDay[]
) {
    if (data != null) {
        const chartData = data.map((element) => {
            const dayName = dayMapping[element.dayName];
            return {
                day: dayName,
                sales: {
                    label: 'Sales',
                    value: element.bookingAmount,
                },
                passengers: {
                    label: 'Passengers',
                    value: element.bookingPassengerCount,
                },
            };
        });
        return chartData;
    }
    return [];
}

export function formatSalesByMonthAverageChartData(
    data: AgentCompanyDashboardSalesByMonth[],
    startDate: Date,
    endDate: Date
) {
    if (data != null) {
        const monthCounts = getMonthCounts(startDate, endDate);
        const chartData = data.map((element) => {
            const monthCount = monthCounts[element.monthName];
            let salesAmount = element.bookingAmount / monthCount;
            let passengerCount = element.bookingPassengerCount / monthCount;

            // Round the numbers for display
            salesAmount =
                Math.round((salesAmount + Number.EPSILON) * 100) / 100;
            passengerCount =
                Math.round((passengerCount + Number.EPSILON) * 100) / 100;

            return {
                month: element.monthName,
                sales: {
                    label: 'Sales',
                    value: salesAmount,
                },
                passengers: {
                    label: 'Passengers',
                    value: passengerCount,
                },
            };
        });
        return chartData;
    }
    return [];
}

export function formatSalesByMonthChartData(
    data: AgentCompanyDashboardSalesByMonth[]
) {
    if (data != null) {
        const chartData = data.map((element) => {
            return {
                month: element.monthName,
                sales: {
                    label: 'Sales',
                    value: element.bookingAmount,
                },
                passengers: {
                    label: 'Passengers',
                    value: element.bookingPassengerCount,
                },
            };
        });
        return chartData;
    }
    return [];
}

export function formatSalesData(
    tourSalesByProduct: AgentCompanyDashboardTourSalesByProduct[]
) {
    if (tourSalesByProduct && tourSalesByProduct.length > 0) {
        const chartData = tourSalesByProduct
            .map((element) => {
                const avgSaleValue = (
                    element.totalSalesDollar / element.bookingCount
                ).toFixed(2);
                const chartObj = {
                    name: { value: element.tourName },
                    sales: {
                        label: 'Sales',
                        value: element.totalSalesDollar,
                    },
                    guests: {
                        label: 'Guests',
                        value: element.totalCustomer,
                    },
                    avgSale: {
                        label: 'Average Sale',
                        value: avgSaleValue,
                    },
                    bookings: {
                        label: 'Bookings',
                        value: element.bookingCount,
                    },
                    bookingWindow: {
                        label: 'Booking Window',
                        value: element.bookingWindow,
                    },
                };
                return chartObj;
            })
            .sort((a, b) => {
                // Sort the data from highes sales value to lowest
                if (a.sales.value > b.sales.value) {
                    return -1;
                }
                if (a.sales.value < b.sales.value) {
                    return 1;
                }
                return 0;
            });

        const chartLabels: string[] = [];
        chartData.forEach((element) => {
            chartLabels.push(element.name.value);
        });

        return {
            labels: chartLabels,
            datasets: [
                {
                    data: chartData,
                    parsing: { key: 'sales.value' },
                },
            ],
        };
    }
    return undefined;
}

function getDayCounts(startDate: Date, endDate: Date) {
    // Get the day counts for needed averages
    return Object.entries(dayMappingInts).reduce<Record<string, number>>(
        (acc, [key, value]) => {
            acc[value] = countWeekdaysBetween(startDate, endDate, +key);
            return acc;
        },
        {}
    );
}

function countWeekdaysBetween(
    startDate: Date,
    endDate: Date,
    dayOfWeek: number
): number {
    const startDay = startDate.getDay();
    const diff = dayOfWeek - startDay;
    const adjustedStartDate = new Date(
        startDate.getTime() + (diff < 0 ? 7 + diff : diff) * 86400000
    );
    const daysBetween = Math.ceil(
        (endDate.getTime() - adjustedStartDate.getTime()) / 86400000
    );
    return (
        Math.floor(daysBetween / 7) +
        (adjustedStartDate.getDay() <= dayOfWeek ? 1 : 0)
    );
}

function getMonthCounts(startDate: Date, endDate: Date) {
    // Get the day counts for needed averages
    return Object.entries(monthMappingInts).reduce<Record<string, number>>(
        (acc, [key, value]) => {
            acc[value] = countMonthsBetween(startDate, endDate, +key);
            return acc;
        },
        {}
    );
}

function countMonthsBetween(
    startDate: Date,
    endDate: Date,
    monthOfYear: number
): number {
    let count = 0;
    const startMonth = startDate.getMonth(); // getMonth() returns zero-based index
    const endMonth = endDate.getMonth();
    const startYear = startDate.getFullYear();
    const endYear = endDate.getFullYear();

    // Loop through each year between startYear and endYear
    for (let year = startYear; year <= endYear; year++) {
        let startCountMonth = 0;
        let endCountMonth = 11;

        // If this is the start year, start counting from the startMonth
        if (year === startYear) {
            startCountMonth = startMonth;
        }

        // If this is the end year, stop counting at the endMonth
        if (year === endYear) {
            endCountMonth = endMonth;
        }

        // Loop through each month of the year and increment count if the month matches the monthOfYear
        for (let month = startCountMonth; month <= endCountMonth; month++) {
            if (month === monthOfYear) {
                count++;
            }
        }
    }

    return count;
}
