import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { NavbarComponent } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-public',
    templateUrl: './public.component.html',
    styleUrls: ['./public.component.scss'],
    imports: [CommonModule, RouterModule, NavbarComponent],
})
export class PublicComponent {}
