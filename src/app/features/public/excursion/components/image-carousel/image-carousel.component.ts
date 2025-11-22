import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GalleriaModule } from 'primeng/galleria';
import { TourImage } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-image-carousel',
    templateUrl: './image-carousel.component.html',
    styleUrls: ['./image-carousel.component.scss'],
    imports: [CommonModule, GalleriaModule],
})
export class ImageCarouselComponent {
    @Input() images: TourImage[] = [];
}
