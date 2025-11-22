import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputSwitchModule } from 'primeng/inputswitch';
import { FeatureFlagState, BetaFeaturesAgentConfig } from '@app/core';
import { map } from 'rxjs';
import { DividerModule } from 'primeng/divider';

@Component({
    standalone: true,
    selector: 'app-feature-controls',
    templateUrl: './feature-controls.component.html',
    styleUrls: ['./feature-controls.component.scss'],
    imports: [CommonModule, FormsModule, InputSwitchModule, DividerModule],
})
export class FeatureControlsComponent {
    featureFlagState = inject(FeatureFlagState);
    betaFeaturesAgentConfig = BetaFeaturesAgentConfig;
    betaAgentFeatures$ = this.featureFlagState.betaFeatures$.pipe(
        map(
            // set this to type any so we don't have to deal with types in the template
            (betaFeatures) => betaFeatures.agent as any
        )
    );

    toggleFeature(featureKey: string, isEnabled: boolean): void {
        this.featureFlagState.toggleBetaAgentFeatures(featureKey, isEnabled);
    }
}
