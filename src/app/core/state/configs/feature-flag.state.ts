import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Subscription, map } from 'rxjs';
import {
    ApiFeaturesService,
    AuthService,
    StorageService,
} from '../../services';
import { Feature } from '@app/core';
import { environment } from 'src/environments/environment';

export const BetaFeaturesAgentConfig: {
    [key: string]: {
        name: string;
        description: string;
    };
} = {
    dtd: {
        name: 'Daily Tour Dispatch',
        description:
            'Displays a download option for the "Daily Tour Dispatch" mobile application.',
    },
    earnings: {
        name: 'Earnings',
        description: 'This is still currently being developed',
    },
    billings: {
        name: 'Billings',
        description: 'This is still currently being developed',
    },
};

export const BetaFeaturesB2cConfig: {
    [key: string]: {
        name: string;
        description: string;
    };
} = {};

interface FeatureCategory {
    isActive: boolean;
    pages: Record<string, FeaturePage>;
}

interface FeaturePage {
    isActive: boolean;
    features: Record<string, boolean>;
}

interface IFeatureFlagState {
    prodFeatures: {
        agent: Record<string, FeatureCategory>;
        b2c: Record<string, FeatureCategory>;
    };
    betaFeatures: {
        agent: {
            dtd: boolean;
            earnings: boolean;
            billings: boolean;
        };
        b2c: Record<string, boolean>;
    };
}
const DefaultState: IFeatureFlagState = {
    // prod features shouldn't be toggleable by the user,
    // we should only turn them on/off here
    prodFeatures: environment.featureFlags,
    betaFeatures: {
        agent: {
            dtd: false,
            earnings: false,
            billings: false,
        },
        b2c: {},
    },
};
@Injectable({
    providedIn: 'root',
})
export class FeatureFlagState {
    featureFlag$ = new BehaviorSubject<IFeatureFlagState>(DefaultState);
    currentPages$ = new BehaviorSubject<Feature[]>([]);
    apiFeaturesService = inject(ApiFeaturesService);
    private pageSubscription: Subscription | undefined;

    betaFeatures$ = this.featureFlag$.pipe(
        map((featureFlag) => featureFlag.betaFeatures)
    );

    prodFeatures$ = this.featureFlag$.pipe(
        map((featureFlag) => featureFlag.prodFeatures)
    );

    storageService = inject(StorageService);
    authService = inject(AuthService);

    userSubscription: Subscription | undefined;
    init(): void {
        if (this.userSubscription) {
            return;
        }
        this.userSubscription = this.authService.user$.subscribe((user) => {
            if (user) {
                this.syncFromLocalStorage();
            } else {
                this.reset();
            }
        });
    }

    reset(): void {
        this.featureFlag$.next(DefaultState);
        this.storageService.removeItem('featureFlag');
    }

    initPages(): void {
        if (this.pageSubscription) {
            return;
        }
        this.pageSubscription = this.apiFeaturesService
            .getGlobalFeatureOverview()
            .pipe(
                map((res) => {
                    return res.data;
                })
            )
            .subscribe((res) => {
                this.currentPages$.next(res);
            });
    }

    toggleProdAgentCategory(category: string, isEnabled: boolean): void {
        const featureFlag = {
            ...DefaultState.prodFeatures.agent,
            ...this.featureFlag$.getValue(),
        };
        if (category in DefaultState.prodFeatures.agent) {
            this.featureFlag$.next({
                ...DefaultState,
                ...featureFlag,
                prodFeatures: {
                    ...DefaultState.prodFeatures,
                    ...featureFlag.prodFeatures,
                    agent: {
                        ...DefaultState.prodFeatures.agent,
                        ...featureFlag.prodFeatures.agent,
                        [category]: {
                            isActive: isEnabled,
                            pages: Object.entries(
                                DefaultState.prodFeatures.agent[category].pages
                            ).reduce<Record<string, FeaturePage>>(
                                (acc, [pageKey, pageValue]) => {
                                    acc[pageKey] = {
                                        isActive: isEnabled,
                                        features: Object.keys(
                                            pageValue.features
                                        ).reduce<Record<string, boolean>>(
                                            (featureAcc, featureKey) => {
                                                featureAcc[featureKey] =
                                                    isEnabled;
                                                return featureAcc;
                                            },
                                            {}
                                        ),
                                    };
                                    return acc;
                                },
                                {}
                            ),
                        },
                    },
                },
            });
            this.syncToLocalStorage();
        }
    }

    toggleProdAgentPage(
        category: string,
        page: string,
        isEnabled: boolean
    ): void {
        const featureFlag = {
            ...DefaultState.prodFeatures.agent,
            ...this.featureFlag$.getValue(),
        };
        if (
            category in DefaultState.prodFeatures.agent &&
            page in DefaultState.prodFeatures.agent[category].pages
        ) {
            const updatedPages = {
                isActive: isEnabled,
                features: Object.keys(
                    featureFlag.prodFeatures.agent[category].pages[page]
                        .features
                ).reduce<Record<string, boolean>>((featureAcc, featureKey) => {
                    featureAcc[featureKey] = isEnabled;
                    return featureAcc;
                }, {}),
            };
            this.featureFlag$.next({
                ...DefaultState,
                ...featureFlag,
                prodFeatures: {
                    ...DefaultState.prodFeatures,
                    ...featureFlag.prodFeatures,
                    agent: {
                        ...DefaultState.prodFeatures.agent,
                        ...featureFlag.prodFeatures.agent,
                        [category]: {
                            isActive: Object.values(updatedPages).some(
                                (item) => item === true
                            ),
                            pages: {
                                ...featureFlag.prodFeatures.agent[category]
                                    .pages,
                                [page]: updatedPages,
                            },
                        },
                    },
                },
            });
            this.syncToLocalStorage();
        }
    }

    toggleProdAgentFeature(
        category: string,
        page: string,
        feature: string,
        isEnabled: boolean
    ): void {
        const featureFlag = {
            ...DefaultState.prodFeatures.agent,
            ...this.featureFlag$.getValue(),
        };
        if (
            category in DefaultState.prodFeatures.agent &&
            page in DefaultState.prodFeatures.agent[category].pages &&
            feature in
                DefaultState.prodFeatures.agent[category].pages[page].features
        ) {
            const updatedFeatures = {
                ...featureFlag.prodFeatures.agent[category].pages[page]
                    .features,
                [feature]: isEnabled,
            };

            this.featureFlag$.next({
                ...DefaultState,
                ...featureFlag,
                prodFeatures: {
                    ...DefaultState.prodFeatures,
                    ...featureFlag.prodFeatures,
                    agent: {
                        ...DefaultState.prodFeatures.agent,
                        ...featureFlag.prodFeatures.agent,
                        [category]: {
                            isActive:
                                isEnabled ||
                                featureFlag.prodFeatures.agent[category]
                                    .isActive,
                            pages: {
                                ...featureFlag.prodFeatures.agent[category]
                                    .pages,
                                [page]: {
                                    isActive: Object.values(
                                        updatedFeatures
                                    ).some((item) => item === true),
                                    features: updatedFeatures,
                                },
                            },
                        },
                    },
                },
            });
            this.syncToLocalStorage();
        }
    }

    toggleBetaAgentFeatures(feature: string, isEnabled: boolean): void {
        const featureFlag = {
            ...DefaultState.betaFeatures.agent,
            ...this.featureFlag$.getValue(),
        };
        if (feature in DefaultState.betaFeatures.agent) {
            this.featureFlag$.next({
                ...DefaultState,
                ...featureFlag,
                betaFeatures: {
                    ...DefaultState.betaFeatures,
                    ...featureFlag.betaFeatures,
                    agent: {
                        ...DefaultState.betaFeatures.agent,
                        ...featureFlag.betaFeatures.agent,
                        [feature]: isEnabled,
                    },
                },
            });
            this.syncToLocalStorage();
        }
    }

    toggleBetaB2cFeatures(feature: string, isEnabled: boolean): void {
        const featureFlag = {
            ...DefaultState.betaFeatures.b2c,
            ...this.featureFlag$.getValue(),
        };
        if (feature in DefaultState.betaFeatures.b2c) {
            this.featureFlag$.next({
                ...DefaultState,
                ...featureFlag,
                betaFeatures: {
                    ...DefaultState.betaFeatures,
                    ...featureFlag.betaFeatures,
                    b2c: {
                        ...DefaultState.betaFeatures.b2c,
                        ...featureFlag.betaFeatures.b2c,
                        [feature]: isEnabled,
                    },
                },
            });
            this.syncToLocalStorage();
        }
    }

    private syncToLocalStorage(): void {
        const featureFlag = this.featureFlag$.getValue();
        this.storageService.setItem('featureFlag', JSON.stringify(featureFlag));
    }

    private syncFromLocalStorage(): void {
        const storedFeatureFlag = this.storageService.getItem('featureFlag');

        if (storedFeatureFlag) {
            try {
                const parsedFeatureFlag = JSON.parse(
                    storedFeatureFlag
                ) as IFeatureFlagState;
                this.featureFlag$.next(parsedFeatureFlag);
            } catch (err) {
                // error parsing stored cart, clear the cart
                // to avoid problems with it
                this.storageService.removeItem('featureFlag');
            }
        }
    }
}
