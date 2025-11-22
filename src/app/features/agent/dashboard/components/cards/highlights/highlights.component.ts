import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
    standalone: true,
    selector: 'app-highlights',
    templateUrl: './highlights.component.html',
    styleUrls: ['../cards-common.scss', './highlights.component.scss'],
    imports: [CommonModule],
})
export class HighlightsComponent {
    @Input() stats:
        | {
              sales: number;
              guests: number;
              bookings: number;
              avgSales: number;
          }
        | undefined = undefined;
    @Input() loading = false;
}
