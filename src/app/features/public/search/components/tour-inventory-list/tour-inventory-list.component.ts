import { Component, Input } from '@angular/core';
import { TourInventory } from '@app/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RatingModule } from 'primeng/rating';

@Component({
    standalone: true,
    selector: 'app-tour-inventory-list',
    templateUrl: './tour-inventory-list.component.html',
    styleUrls: ['./tour-inventory-list.component.scss'],
    imports: [CommonModule, FormsModule, RatingModule, RouterModule],
})
export class TourInventoryListComponent {
    @Input() tours: (TourInventory & {
        isArrivingByCruise: boolean;
        link: string;
    })[] = [];
}
