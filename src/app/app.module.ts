import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { MarkdownModule } from 'ngx-markdown';
// Error Handler Interceptor
import { HttpErrorInterceptor } from '@app/core';

// MSAL IMPORTS
import {
    IPublicClientApplication,
    PublicClientApplication,
    InteractionType,
} from '@azure/msal-browser';
import {
    MsalGuard,
    MsalInterceptor,
    MsalBroadcastService,
    MsalInterceptorConfiguration,
    MsalModule,
    MsalService,
    MSAL_GUARD_CONFIG,
    MSAL_INSTANCE,
    MSAL_INTERCEPTOR_CONFIG,
    MsalGuardConfiguration,
    MsalRedirectComponent,
    ProtectedResourceScopes,
} from '@azure/msal-angular';

import { msalConfig, loginRequest, protectedResources } from './auth-config';

// Custom Modules
import {
    ConfirmationDialogComponent,
    ErrorDialogComponent,
    LoaderComponent,
    LoaderStaticComponent,
    MessagePopupContainerComponent,
    SuccessDialogComponent,
} from './shared';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';

/**
 * Here we pass the configuration parameters to create an MSAL instance.
 * For more info, visit: https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-angular/docs/v2-docs/configuration.md
 */
export function MSALInstanceFactory(): IPublicClientApplication {
    return new PublicClientApplication(msalConfig);
}

/**
 * MSAL Angular will automatically retrieve tokens for resources
 * added to protectedResourceMap. For more info, visit:
 * https://github.com/AzureAD/microsoft-authentication-library-for-js/blob/dev/lib/msal-angular/docs/v2-docs/initialization.md#get-tokens-for-web-api-calls
 */
export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
    const protectedResourceMap = new Map<
        string,
        Array<string | ProtectedResourceScopes> | null
    >();
    const protectedScopeMap = [
        {
            httpMethod: 'GET',
            scopes: [...protectedResources.cruiseCodeWebApi.scopes.read],
        },
        {
            httpMethod: 'POST',
            scopes: [...protectedResources.cruiseCodeWebApi.scopes.write],
        },
        {
            httpMethod: 'PUT',
            scopes: [...protectedResources.cruiseCodeWebApi.scopes.write],
        },
        {
            httpMethod: 'DELETE',
            scopes: [...protectedResources.cruiseCodeWebApi.scopes.write],
        },
    ];
    // Protect the specific endpoints for writing reviews
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint +
            'TourInventory/PostTourReview',
        protectedScopeMap
    );
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint +
            'TourInventory/PostTourReviewComment',
        protectedScopeMap
    );

    // Allow all other tour inventory requests
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint + 'TourInventory',
        null
    );

    // Protect the specific endpoints for getting and updating user information
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint + 'B2C/GetB2CUser',
        protectedScopeMap
    );
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint + 'B2C/UpdateB2CUser',
        protectedScopeMap
    );

    // Allow all other B2C requests
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint + 'B2C',
        null
    );

    // protect the rest of the website
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint,
        protectedScopeMap
    );

    // protect the rest of the website
    protectedResourceMap.set(
        protectedResources.cruiseCodeWebApi.endpoint,
        protectedScopeMap
    );

    return {
        interactionType: InteractionType.Redirect,
        protectedResourceMap,
    };
}

/**
 * Set your default interaction type for MSALGuard here. If you have any
 * additional scopes you want the user to consent upon login, add them here as well.
 */
export function MSALGuardConfigFactory(): MsalGuardConfiguration {
    return {
        interactionType: InteractionType.Redirect,
        authRequest: loginRequest,
    };
}

@NgModule({
    declarations: [AppComponent],
    imports: [
        BrowserModule,
        BrowserAnimationsModule,
        RouterModule,
        FormsModule,
        AppRoutingModule,
        HttpClientModule,
        MsalModule,
        ToastModule,
        CalendarModule.forRoot({
            provide: DateAdapter,
            useFactory: adapterFactory,
        }),
        MarkdownModule.forRoot(),
        // TODO: remove this once other components are separated out
        MessagePopupContainerComponent,
        LoaderComponent,
        LoaderStaticComponent,
        ConfirmationDialogComponent,
        SuccessDialogComponent,
        ErrorDialogComponent,
    ],
    providers: [
        {
            provide: HTTP_INTERCEPTORS,
            useClass: MsalInterceptor,
            multi: true,
        },
        {
            provide: HTTP_INTERCEPTORS,
            useClass: HttpErrorInterceptor,
            multi: true,
        },
        {
            provide: MSAL_INSTANCE,
            useFactory: MSALInstanceFactory,
        },
        {
            provide: MSAL_GUARD_CONFIG,
            useFactory: MSALGuardConfigFactory,
        },
        {
            provide: MSAL_INTERCEPTOR_CONFIG,
            useFactory: MSALInterceptorConfigFactory,
        },
        MsalService,
        MsalGuard,
        MsalBroadcastService,
        MessageService,
    ],
    exports: [],
    bootstrap: [AppComponent, MsalRedirectComponent],
})
export class AppModule {}
