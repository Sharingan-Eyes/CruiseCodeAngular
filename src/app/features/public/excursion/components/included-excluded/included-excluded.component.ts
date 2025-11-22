import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourDetails } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-included-excluded',
    templateUrl: './included-excluded.component.html',
    styleUrls: ['../../excursion.scss', './included-excluded.component.scss'],
    imports: [CommonModule],
})
export class IncludedExcludedComponent {
    @Input() details: TourDetails | undefined = undefined;
}
