import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourDetails } from '@app/core';
import { InchFeetPipe } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-restrictions',
    templateUrl: './restrictions.component.html',
    styleUrls: ['../../excursion.scss', './restrictions.component.scss'],
    imports: [CommonModule, InchFeetPipe],
})
export class RestrictionsComponent {
    @Input() details: TourDetails | undefined = undefined;
}
