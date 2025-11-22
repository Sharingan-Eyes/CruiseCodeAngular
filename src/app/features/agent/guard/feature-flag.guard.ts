import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { FeatureFlagState } from '@app/core';

export const featureFlagCanActivate: CanActivateFn = (route, state) => {
    const featureFlagState = inject(FeatureFlagState);
    const router = inject(Router);
    return featureFlagState.featureFlag$.pipe(
        map((featureFlags) => {
            const featureFlag = route.data['featureFlag'];
            if (featureFlag) {
                const agentProdFeatures = featureFlags.prodFeatures.agent;
                if (
                    featureFlag &&
                    featureFlag.feature in agentProdFeatures &&
                    agentProdFeatures[featureFlag.feature].isActive === true &&
                    featureFlag.page in
                        agentProdFeatures[featureFlag.feature].pages &&
                    agentProdFeatures[featureFlag.feature].pages[
                        featureFlag.page
                    ].isActive === true
                ) {
                    return true;
                }
                router.navigate(['/agent']);
                return false;
            }

            const betaFeatureFlag = route.data['betaFeatureFlag'];
            if (betaFeatureFlag) {
                const agentBetaFeatures = featureFlags.betaFeatures.agent;
                if (
                    betaFeatureFlag in agentBetaFeatures &&
                    agentBetaFeatures[
                        betaFeatureFlag as keyof typeof agentBetaFeatures
                    ] === true
                ) {
                    return true;
                }
                // redirect to home page
                router.navigate(['/agent']);
                return false;
            }
            return true;
        })
    );
};
