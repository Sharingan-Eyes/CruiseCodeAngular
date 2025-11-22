import { Route } from '@angular/router';

export const FEATURE_CONTROL_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./feature-controls.component').then(
                (c) => c.FeatureControlsComponent
            ),
        children: [
            {
                path: '',
                loadComponent: () =>
                    import(
                        './subpages/global-controls/global-controls.component'
                    ).then((c) => c.GlobalControlsComponent),
            },
            {
                path: ':roleId',
                loadComponent: () =>
                    import(
                        './subpages/role-based-controls/role-based-controls.component'
                    ).then((c) => c.RoleBasedControlsComponent),
            },
        ],
    },
];
