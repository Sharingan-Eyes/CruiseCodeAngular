import { Component, Input } from '@angular/core';
import { LineChartComponent } from '../../charts';
import { CommonModule } from '@angular/common';
import { ChartData } from '../../../utils';

@Component({
    standalone: true,
    selector: 'app-sales-by-month',
    templateUrl: './sales-by-month.component.html',
    styleUrls: ['../cards-common.scss', './sales-by-month.component.scss'],
    imports: [CommonModule, LineChartComponent],
})
export class SalesByMonthComponent {
    @Input() salesByMonthChartData: ChartData | undefined = undefined;
    @Input() loading = false;
}
