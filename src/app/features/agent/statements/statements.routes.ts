import { Route } from '@angular/router';
import { featureFlagCanActivate } from '../guard';

export const STATEMENTS_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./overview/overview.component').then(
                (c) => c.OverviewComponent
            ),
        canActivate: [featureFlagCanActivate],
        data: {
            featureFlag: {
                feature: 'statements',
                page: 'overview',
            },
        },
    },
    {
        path: ':year/:month',
        loadComponent: () =>
            import('./monthly/monthly.component').then(
                (c) => c.MonthlyComponent
            ),
        canActivate: [featureFlagCanActivate],
        data: {
            featureFlag: {
                feature: 'statements',
                page: 'details',
            },
        },
    },
];
