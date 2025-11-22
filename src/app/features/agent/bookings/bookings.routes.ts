import { Route } from '@angular/router';
import { featureFlagCanActivate } from '../guard';
import { unsavedChangesCanDeactivate } from '@app/core';

export const BOOKINGS_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./overview/overview.component').then(
                (c) => c.OverviewComponent
            ),
        canActivate: [featureFlagCanActivate],
        data: {
            featureFlag: {
                feature: 'booking',
                page: 'overview',
            },
        },
    },
    {
        path: ':id',
        loadComponent: () =>
            import('./manage/manage.component').then((c) => c.ManageComponent),
        canActivate: [featureFlagCanActivate],
        canDeactivate: [unsavedChangesCanDeactivate],
        data: {
            featureFlag: {
                feature: 'booking',
                page: 'manage',
            },
        },
    },
];
