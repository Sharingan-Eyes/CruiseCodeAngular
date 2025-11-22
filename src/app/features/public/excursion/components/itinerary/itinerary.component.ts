import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourDetails } from '@app/core';
import { TimelineModule } from 'primeng/timeline';

@Component({
    standalone: true,
    selector: 'app-itinerary',
    templateUrl: './itinerary.component.html',
    styleUrls: ['../../excursion.scss', './itinerary.component.scss'],
    imports: [CommonModule, TimelineModule],
})
export class ItineraryComponent {
    @Input() details: TourDetails | undefined = undefined;
}
