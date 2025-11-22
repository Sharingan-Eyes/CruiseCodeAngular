import { Component, Input } from '@angular/core';
import { VerticalBarChartComponent } from '../../charts';
import { CommonModule } from '@angular/common';
import { ChartData } from '../../../utils';

@Component({
    standalone: true,
    selector: 'app-sales-by-day',
    templateUrl: './sales-by-day.component.html',
    styleUrls: ['../cards-common.scss', './sales-by-day.component.scss'],
    imports: [CommonModule, VerticalBarChartComponent],
})
export class SalesByDayComponent {
    @Input() salesByDayChartData: ChartData | undefined = undefined;
    @Input() loading = false;
}
