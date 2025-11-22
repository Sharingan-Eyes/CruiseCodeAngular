import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourDetails } from '@app/core';
import { AccordionModule } from 'primeng/accordion';
@Component({
    standalone: true,
    selector: 'app-faq',
    templateUrl: './faq.component.html',
    styleUrls: ['../../excursion.scss', './faq.component.scss'],
    imports: [CommonModule, AccordionModule],
})
export class FaqComponent {
    @Input() details: TourDetails | undefined = undefined;
}
