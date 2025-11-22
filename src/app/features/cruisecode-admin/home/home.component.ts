import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    imports: [CommonModule, RouterModule],
})
export class HomeComponent {
    adminFeatures: {
        icon: string;
        label: string;
        path: string;
    }[] = [
        {
            icon: 'pi-sitemap',
            label: 'Feature Controls',
            path: '../feature-controls',
        },
        {
            icon: 'pi-cloud',
            label: 'API Tester',
            path: '../api',
        },
        {
            icon: 'pi-shield',
            label: 'Authentication Helper',
            path: '../auth',
        },
        {
            icon: 'pi-key',
            label: 'Connect',
            path: '../connect',
        },
        {
            icon: 'pi-wrench',
            label: 'URL Parser',
            path: '../url-parser',
        },
    ];
}
