import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrowserUtils } from '@azure/msal-browser';
import { MsalGuard, MsalRedirectComponent } from '@azure/msal-angular';
import { roles } from './auth-config';
import { canActivate } from '@app/core';
import { SignInRedirectComponent } from './sign-in-redirect.component';

const routes: Routes = [
    {
        path: 'agent',
        loadChildren: () =>
            import('./features/agent/agent.routes').then((r) => r.AGENT_ROUTES),
        canActivate: [MsalGuard, canActivate],
        data: {
            expectedRole: [roles.Agent],
            overrideRole: [roles.Admin, roles.Developer],
        },
    },
    {
        path: 'user',
        loadChildren: () =>
            import('./features/user/user.routes').then((r) => r.USER_ROUTES),
        canActivate: [MsalGuard, canActivate],
        data: {
            expectedRole: [roles.User],
            overrideRole: [roles.Admin, roles.Developer],
        },
    },
    {
        path: 'developer',
        loadChildren: () =>
            import('./features/developer/developer.routes').then(
                (r) => r.DEVELOPER_ROUTES
            ),
    },
    {
        path: 'cruisecode-admin',
        loadChildren: () =>
            import('./features/cruisecode-admin/cruisecode-admin.routes').then(
                (r) => r.CRUISECODE_ADMIN_ROUTES
            ),
        canActivate: [MsalGuard, canActivate],
        data: {
            expectedRole: [roles.CruiseCodeAdmin],
            overrideRole: [roles.Developer],
        },
    },
    {
        // Needed for handling redirect after login
        path: 'auth',
        component: MsalRedirectComponent,
    },
    {
        // for when automatically logging in doesn't work, redirect the user to sign-in-redirect
        // path and it will trigger the signin redirect flow
        path: 'sign-in-redirect',
        component: SignInRedirectComponent,
    },
    {
        path: '',
        loadChildren: () =>
            import('./features/public/public.routes').then(
                (r) => r.PUBLIC_ROUTES
            ),
    },
    { path: '**', redirectTo: '' },
];

@NgModule({
    imports: [
        RouterModule.forRoot(routes, {
            anchorScrolling: 'enabled',
            scrollPositionRestoration: 'top',
            scrollOffset: [0, 90],
            // Don't perform initial navigation in iframes or popups
            // this is related to MSAL not supporting some functionality when the app
            // is embeded in an iframe (this should never be the case, but leaving it here,
            // in case it becomes a requirement in the future).
            // You'll see a similar check on app.component.html on the router-outlet,
            // that is for the same reason outlined here.
            // More context: https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-browser/docs/iframe-usage.md
            initialNavigation:
                !BrowserUtils.isInIframe() && !BrowserUtils.isInPopup()
                    ? 'enabledNonBlocking'
                    : 'disabled', // Set to enabledBlocking to use Angular Universal
        }),
    ],
    exports: [RouterModule],
})
export class AppRoutingModule {}
