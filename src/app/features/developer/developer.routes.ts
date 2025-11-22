import { Route } from '@angular/router';

const ChildRoutes: Route[] = [
    {
        path: '',
        redirectTo: 'welcome',
        pathMatch: 'full',
    },
    {
        path: 'docs/:id',
        loadChildren: () =>
            import('./docs/docs.module').then((c) => c.DocsModule),
    },
    {
        path: 'docs',
        loadChildren: () =>
            import('./docs/docs.module').then((c) => c.DocsModule),
    },
    {
        path: 'welcome',
        loadChildren: () =>
            import('./welcome/welcome.module').then((c) => c.WelcomeModule),
    },
    {
        path: 'settings',
        loadChildren: () =>
            import('./settings/settings.module').then((c) => c.SettingsModule),
    },
    {
        path: 'demo',
        loadChildren: () =>
            import('./demo/demo.routes').then((r) => r.DEMO_ROUTES),
    },
    {
        path: 'getting-started',
        loadChildren: () =>
            import('./getting-started/getting-started.module').then(
                (c) => c.GettingStartedModule
            ),
    },
];
export const DEVELOPER_ROUTES: Route[] = [
    {
        path: ':version',
        loadComponent: () =>
            import('./developer.component').then((c) => c.DeveloperComponent),
        children: ChildRoutes,
    },
    {
        path: '',
        loadComponent: () =>
            import('./developer.component').then((c) => c.DeveloperComponent),
        children: ChildRoutes,
    },
];
