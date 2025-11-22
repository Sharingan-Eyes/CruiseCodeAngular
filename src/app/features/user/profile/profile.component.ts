import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ContactInfoComponent, FeatureControlsComponent } from './components';
import { ProfileService } from './profile.service';
import { environment } from 'src/environments/environment';

@Component({
    standalone: true,
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['../user-dashboard.scss', './profile.component.scss'],
    imports: [CommonModule, ContactInfoComponent, FeatureControlsComponent],
    providers: [ProfileService],
})
export class ProfileComponent {
    displayFeatureFlagsControl = environment.displayFeatureFlagsControl;
}
