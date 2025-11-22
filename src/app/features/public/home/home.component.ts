import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SearchToursComponent } from '../shared';

@Component({
    standalone: true,
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    imports: [CommonModule, SearchToursComponent],
})
export class HomeComponent {}
