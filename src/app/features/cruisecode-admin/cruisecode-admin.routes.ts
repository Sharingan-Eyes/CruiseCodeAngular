import { Route } from '@angular/router';

export const CRUISECODE_ADMIN_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./cruisecode-admin.component').then(
                (c) => c.CruisecodeAdminComponent
            ),
        children: [
            {
                path: '',
                redirectTo: 'home',
                pathMatch: 'full',
            },
            {
                path: 'home',
                loadComponent: () =>
                    import('./home/home.component').then(
                        (c) => c.HomeComponent
                    ),
            },
            {
                path: 'api',
                loadComponent: () =>
                    import('./api/api.component').then((c) => c.ApiComponent),
            },
            {
                path: 'auth',
                loadComponent: () =>
                    import('./auth/auth.component').then(
                        (c) => c.AuthComponent
                    ),
            },
            {
                path: 'connect',
                loadComponent: () =>
                    import('./connect/connect.component').then(
                        (c) => c.ConnectComponent
                    ),
            },
            {
                path: 'feature-controls',
                loadChildren: () =>
                    import('./feature-controls/feature-controls.routes').then(
                        (r) => r.FEATURE_CONTROL_ROUTES
                    ),
            },
            {
                path: 'url-parser',
                loadComponent: () =>
                    import('./url-parser/url-parser.component').then(
                        (c) => c.UrlParserComponent
                    ),
            },
        ],
    },
];
