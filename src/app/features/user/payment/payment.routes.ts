import { Route } from '@angular/router';
import { featureFlagCanActivate } from '../guard';

export const PAYMENT_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./manage/manage.component').then((c) => c.ManageComponent),
    },
    {
        path: 'new',
        loadComponent: () =>
            import('./new/new.component').then((c) => c.NewComponent),
        canActivate: [featureFlagCanActivate],
        data: {
            featureFlag: {
                feature: 'payments',
                page: 'addPayment',
            },
        },
    },
    {
        path: 'edit/:id',
        loadComponent: () =>
            import('./edit/edit.component').then((c) => c.EditComponent),
        canActivate: [featureFlagCanActivate],
        data: {
            featureFlag: {
                feature: 'payments',
                page: 'editPayment',
            },
        },
    },
];
