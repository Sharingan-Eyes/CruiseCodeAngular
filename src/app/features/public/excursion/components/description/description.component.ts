import { Component, ElementRef, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourDetails } from '@app/core';
import { ButtonModule } from 'primeng/button';

@Component({
    standalone: true,
    selector: 'app-description',
    templateUrl: './description.component.html',
    styleUrls: ['../../excursion.scss', './description.component.scss'],
    imports: [CommonModule, ButtonModule],
})
export class DescriptionComponent {
    @Input() details: TourDetails | undefined = undefined;
    @ViewChild('description') description: ElementRef | undefined;

    displayMoreButton = false;
    displayAll = false;

    ngOnChanges(): void {
        // wait for next tick before trying to calculate overflow
        setTimeout(() => {
            if (this.description) {
                const element = this.description.nativeElement;
                if (
                    element.offsetHeight < element.scrollHeight ||
                    element.offsetWidth < element.scrollWidth
                ) {
                    this.displayMoreButton = true;
                }
            }
        });
    }

    displayMore(): void {
        this.displayMoreButton = false;
        this.displayAll = true;
    }
}
