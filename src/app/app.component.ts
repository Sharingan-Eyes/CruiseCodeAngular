import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
    NavigationState,
    AuthService,
    CartState,
    UIState,
    MetaService,
    FeatureFlagState,
    UserState,
} from '@app/core';
import { EventType } from '@azure/msal-browser';
import { debounce, distinctUntilChanged, filter, map, of, timer } from 'rxjs';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
})
export class AppComponent {
    isIframe = false;

    router = inject(Router);
    navigationState = inject(NavigationState);
    authService = inject(AuthService);
    cartState = inject(CartState);
    userState = inject(UserState);
    uiState = inject(UIState);
    metaService = inject(MetaService);
    featureFlagState = inject(FeatureFlagState);

    displayApp$ = this.authService.msalEvents$.pipe(
        filter(
            (event) =>
                event.eventType === EventType.HANDLE_REDIRECT_END ||
                event.eventType === EventType.HANDLE_REDIRECT_START
        ),
        distinctUntilChanged((prev, curr) => prev.eventType === curr.eventType),
        debounce((event) =>
            // allow app to settle down before hiding loader
            event.eventType === EventType.HANDLE_REDIRECT_START
                ? of({})
                : timer(500)
        ),
        map((event) => {
            if (event.eventType === EventType.HANDLE_REDIRECT_END) {
                return true;
            }
            return false;
        })
    );

    ngOnInit(): void {
        this.isIframe = window !== window.parent && !window.opener;

        this.navigationState.init();
        this.authService.initListeners();
        this.cartState.init();
        this.metaService.init();
        this.featureFlagState.init();
        this.userState.listenToUserChanges();
    }
}
