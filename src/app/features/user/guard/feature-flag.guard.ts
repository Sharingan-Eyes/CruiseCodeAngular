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
                const b2cProdFeatures = featureFlags.prodFeatures.b2c;
                if (
                    featureFlag &&
                    featureFlag.feature in b2cProdFeatures &&
                    b2cProdFeatures[featureFlag.feature].isActive === true &&
                    featureFlag.page in
                        b2cProdFeatures[featureFlag.feature].pages &&
                    b2cProdFeatures[featureFlag.feature].pages[featureFlag.page]
                        .isActive === true
                ) {
                    return true;
                }
                router.navigate(['/user']);
                return false;
            }

            const betaFeatureFlag = route.data['betaFeatureFlag'];
            if (betaFeatureFlag) {
                const b2cBetaFeatures = featureFlags.betaFeatures.b2c;
                if (
                    betaFeatureFlag in b2cBetaFeatures &&
                    b2cBetaFeatures[
                        betaFeatureFlag as keyof typeof b2cBetaFeatures
                    ] === true
                ) {
                    return true;
                }
                // redirect to home page
                router.navigate(['/user']);
                return false;
            }
            return true;
        })
    );
};
