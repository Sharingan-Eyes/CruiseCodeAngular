import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputSwitchModule } from 'primeng/inputswitch';
import { FeatureFlagState, BetaFeaturesB2cConfig } from '@app/core';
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
    betaFeaturesB2cConfig = BetaFeaturesB2cConfig;
    betaB2cFeatures$ = this.featureFlagState.betaFeatures$.pipe(
        map(
            // set this to type any so we don't have to deal with types in the template
            (betaFeatures) => betaFeatures.b2c as any
        )
    );

    toggleFeature(featureKey: string, isEnabled: boolean): void {
        this.featureFlagState.toggleBetaB2cFeatures(featureKey, isEnabled);
    }
}
