import { Route } from '@angular/router';
import { featureFlagCanActivate } from './guard';

export const AGENT_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./agent.component').then((c) => c.AgentComponent),
        children: [
            {
                path: '',
                redirectTo: 'dashboard',
                pathMatch: 'full',
            },
            {
                path: 'dashboard',
                loadComponent: () =>
                    import('./dashboard/dashboard.component').then(
                        (c) => c.DashboardComponent
                    ),
            },
            {
                path: 'billings',
                loadComponent: () =>
                    import('./billings/billings.component').then(
                        (c) => c.BillingsComponent
                    ),
                canActivate: [featureFlagCanActivate],
                data: {
                    betaFeatureFlag: 'billings',
                },
            },
            {
                path: 'bookings',
                loadChildren: () =>
                    import('./bookings/bookings.routes').then(
                        (r) => r.BOOKINGS_ROUTES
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
                path: 'statements',
                loadChildren: () =>
                    import('./statements/statements.routes').then(
                        (r) => r.STATEMENTS_ROUTES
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
                path: 'earnings',
                loadComponent: () =>
                    import('./earnings/earnings.component').then(
                        (c) => c.EarningsComponent
                    ),
                canActivate: [featureFlagCanActivate],
                data: {
                    betaFeatureFlag: 'earnings',
                },
            },
            {
                path: 'profile',
                loadComponent: () =>
                    import('./profile/profile.component').then(
                        (c) => c.ProfileComponent
                    ),
            },
            {
                path: 'cruise-calendar',
                loadComponent: () =>
                    import('./cruise-calendar/cruise-calendar.component').then(
                        (c) => c.CruiseCalendarComponent
                    ),
                canActivate: [featureFlagCanActivate],
                data: {
                    featureFlag: {
                        feature: 'cruiseCalendar',
                        page: 'mainCalendar',
                    },
                },
            },
            {
                path: 'dtd',
                loadComponent: () =>
                    import('./dtd/dtd.component').then((c) => c.DtdComponent),
                canActivate: [featureFlagCanActivate],
                data: {
                    betaFeatureFlag: 'dtd',
                },
            },
            {
                path: '**',
                redirectTo: 'dashboard',
            },
        ],
    },
];
