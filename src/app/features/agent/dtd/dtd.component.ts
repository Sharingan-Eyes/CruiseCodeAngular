import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { environment } from 'src/environments/environment';

@Component({
    standalone: true,
    selector: 'app-dtd',
    templateUrl: './dtd.component.html',
    styleUrls: ['../agent-dashboard.scss', './dtd.component.scss'],
    imports: [CommonModule, ButtonModule],
})
export class DtdComponent {
    androidAppDownloadUrl = environment.dtdAndroidAppDownloadUrl;
}
