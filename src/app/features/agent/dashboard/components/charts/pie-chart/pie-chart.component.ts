import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import Chart, { ChartConfiguration, ChartItem } from 'chart.js/auto';
import { ChartData } from '../../../utils';

@Component({
    standalone: true,
    selector: 'app-pie-chart',
    templateUrl: './pie-chart.component.html',
    styleUrls: ['./pie-chart.component.scss'],
})
export class PieChartComponent {
    @ViewChild('chartCanvas', { static: false }) chartCanvas:
        | ElementRef<HTMLCanvasElement>
        | undefined;
    @Input() set chartData(value: ChartData) {
        this._chartData = value;
        this.generateChart(value);
    }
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
                type: 'pie',
                data: data,
                options: {
                    maintainAspectRatio: false,
                    responsive: true,
                    plugins: {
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
                                        guests: {
                                            label: string;
                                            value: number;
                                        };
                                        bookings: {
                                            label: string;
                                            value: number;
                                        };
                                        avgSale: {
                                            label: string;
                                            value: number;
                                        };
                                        bookingWindow: {
                                            label: string;
                                            value: string;
                                        };
                                    };
                                    return [
                                        `${dataObject.sales.label}: $${dataObject.sales.value}`,
                                        `${dataObject.guests.label}: ${dataObject.guests.value}`,
                                        `${dataObject.bookings.label}: ${dataObject.bookings.value}`,
                                        `${dataObject.avgSale.label}: $${dataObject.avgSale.value}`,
                                        `${dataObject.bookingWindow.label}: ${dataObject.bookingWindow.value}`,
                                    ];
                                },
                            },
                        },
                        legend: {
                            title: {
                                display: true, // TODO: based on chart data if not empty
                                text: 'Products',
                                font: {
                                    size: 20,
                                    weight: '500',
                                },
                                position: 'start',
                            },
                            labels: {
                                font: {
                                    size: 16,
                                },
                            },
                            position: 'right',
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
