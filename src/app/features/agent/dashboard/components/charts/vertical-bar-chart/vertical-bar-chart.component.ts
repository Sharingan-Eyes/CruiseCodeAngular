import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { Chart, ChartItem, ChartConfiguration } from 'chart.js/auto';
import { ChartData } from '../../../utils';

const DayMappingInts: { [key: number]: string } = {
    0: 'Sunday',
    1: 'Monday',
    2: 'Tuesday',
    3: 'Wednesday',
    4: 'Thursday',
    5: 'Friday',
    6: 'Saturday',
};
@Component({
    standalone: true,
    selector: 'app-vertical-bar-chart',
    templateUrl: './vertical-bar-chart.component.html',
    styleUrls: ['./vertical-bar-chart.component.scss'],
})
export class VerticalBarChartComponent {
    @ViewChild('chartCanvas', { static: false }) chartCanvas:
        | ElementRef<HTMLCanvasElement>
        | undefined;
    @Input() set chartData(value: ChartData) {
        this._chartData = value;
        this.generateChart(value);
    }

    todaysDate = new Date();
    chart: Chart | undefined = undefined;
    private _chartData: ChartData | undefined;
    private _chartCreated = false;

    ngAfterViewInit(): void {
        if (!this._chartCreated && this._chartData) {
            this.generateChart(this._chartData);
        }
    }
    generateChart(data: ChartData): void {
        if (this.chartCanvas) {
            if (this.chart) {
                this.chart.destroy();
            }
            const config: ChartConfiguration = {
                type: 'bar',
                data: data,
                options: {
                    maintainAspectRatio: false,
                    responsive: true,
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text:
                                    data.filterValue === 'sales'
                                        ? 'Dollars'
                                        : 'Passengers',
                                font: {
                                    size: 16,
                                },
                            },
                        },
                        x: {
                            ticks: {
                                callback: (value, index, values) => {
                                    if (index == this.todaysDate.getDay()) {
                                        return `-${DayMappingInts[index]}-`;
                                    } else {
                                        return DayMappingInts[index];
                                    }
                                },
                                backdropColor: 'rgba(255, 255, 0, 0.5)',
                                backdropPadding: 4,
                                showLabelBackdrop: (ctx, options) => {
                                    if (ctx.index == this.todaysDate.getDay()) {
                                        return true;
                                    }
                                    return false;
                                },
                            },
                        },
                    },
                    plugins: {
                        title: {
                            display: false, // set to true if we want to display title
                            font: {
                                size: 22,
                                weight: 'bold',
                            },
                            text:
                                data.filterValue === 'sales'
                                    ? 'Sales By Day'
                                    : 'Passengers By Day',
                        },
                        tooltip: {
                            titleFont: {
                                size: 16,
                            },
                            bodyFont: {
                                size: 14,
                                style: 'normal',
                            },

                            callbacks: {
                                label: (context) => {
                                    const dataPoint = context.dataIndex;
                                    const dataObject = context.dataset.data[
                                        dataPoint
                                    ] as unknown as {
                                        sales: { label: string; value: number };
                                        passengers: {
                                            label: string;
                                            value: number;
                                        };
                                    };
                                    return [
                                        `${dataObject.sales.label}: $${dataObject.sales.value}`,
                                        `${dataObject.passengers.label}: ${dataObject.passengers.value}`,
                                    ];
                                },
                            },
                        },
                    },
                },
            };
            const canvas = this.chartCanvas.nativeElement.getContext('2d');
            this.chart = new Chart(canvas as ChartItem, config);
            this._chartCreated = true;
        }
    }
}
