import { Component, Input } from '@angular/core';
import { PieChartComponent } from '../../charts';
import { CommonModule } from '@angular/common';
import { ChartData } from '../../../utils';

@Component({
    standalone: true,
    selector: 'app-product-data',
    templateUrl: './product-data.component.html',
    styleUrls: ['../cards-common.scss', './product-data.component.scss'],
    imports: [CommonModule, PieChartComponent],
})
export class ProductDataComponent {
    @Input() tourSalesByProductChartData: ChartData | undefined = undefined;
    @Input() loading = false;
}
