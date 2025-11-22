import { CommonModule, Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { NavigationState } from '@app/core';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { environment } from 'src/environments/environment';
import {
    AddAgentModalComponent,
    CompanyAgentsComponent,
    ContactInformationComponent,
    FeatureControlsComponent,
} from './components';
import { ProfileState } from './profile.state';

@Component({
    standalone: true,
    selector: 'app-profile',
    templateUrl: './profile.component.html',
    styleUrls: ['../agent-dashboard.scss', './profile.component.scss'],
    imports: [
        CommonModule,
        ButtonModule,
        RouterModule,
        ContactInformationComponent,
        CompanyAgentsComponent,
        FeatureControlsComponent,
        AddAgentModalComponent,
    ],
    providers: [ProfileState],
})
export class ProfileComponent {
    router = inject(Router);
    location = inject(Location);
    navigationState = inject(NavigationState);
    displayFeatureFlagsControl = environment.displayFeatureFlagsControl;

    back(): void {
        if (this.navigationState.hasHistory()) {
            this.location.back();
        } else {
            this.router.navigate(['/agent']);
        }
    }
}
