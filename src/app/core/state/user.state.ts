import { Injectable, inject } from '@angular/core';
import { AgentProfileState } from './agent';
import { B2CProfileState } from './b2c';
import {
    BehaviorSubject,
    Subscription,
    combineLatest,
    debounceTime,
    filter,
    from,
    lastValueFrom,
    map,
    of,
    switchMap,
    take,
} from 'rxjs';
import {
    ApiFeaturesService,
    ApiPermissionsService,
    AuthService,
} from '../services';
import { debounceTimes } from '../constants';
import {
    AspNetUserAlt,
    FormattedFeatureControls,
    formatFeatureControls,
} from '../models';
import { NavigationEnd, Router } from '@angular/router';

@Injectable({
    providedIn: 'root',
})
export class UserState {
    router = inject(Router);
    agentProfileState = inject(AgentProfileState);
    b2cProfileState = inject(B2CProfileState);
    authService = inject(AuthService);
    permissionsApiService = inject(ApiPermissionsService);
    featureFlagApiService = inject(ApiFeaturesService);
    profileIsLoading$ = new BehaviorSubject<boolean>(false);
    isPrimaryAgent$ = this.agentProfileState.isPrimaryAgent$;
    isLoading$ = combineLatest([
        this.authService.authInProgress$,
        this.profileIsLoading$,
    ]).pipe(
        debounceTime(debounceTimes.apiDebounce), // prevent firing too often when each observable event is triggered close to each other
        map(([authIsLoading, profileIsLoading]) => {
            return authIsLoading || profileIsLoading;
        })
    );
    user$ = this.authService.user$.pipe(
        switchMap((user) => {
            if (user) {
                return from(this.b2cProfileState.getProfile());
            }
            return of(undefined);
        })
    );
    agent$ = this.authService.isAgent$.pipe(
        switchMap((isAgent) => {
            if (isAgent) {
                return from(this.agentProfileState.getAgentProfile());
            }
            return of(undefined);
        })
    );
    controls$ = new BehaviorSubject<FormattedFeatureControls | undefined>(
        undefined
    );

    private userSubscription: Subscription | undefined = undefined;

    listenToUserChanges(): void {
        if (this.userSubscription) {
            return;
        }
        this.userSubscription = this.user$.subscribe((user) => {
            if (user) {
                this.loadAspNetUser().then((aspNetUser) => {
                    const roleId = aspNetUser?.roleId;
                    const companyUniqueId = aspNetUser?.companyUniqueID;
                    if (roleId && companyUniqueId) {
                        this.loadUserPermissions(roleId, companyUniqueId);
                        this.listenToRouteChange(roleId, companyUniqueId);
                    }
                });
            }
        });
    }

    private routerSubscription: Subscription | undefined = undefined;
    listenToRouteChange(roleId: string, companyUniqueId: string): void {
        if (this.routerSubscription) {
            this.routerSubscription.unsubscribe();
            this.routerSubscription = undefined;
        }
        this.routerSubscription = this.router.events
            .pipe(
                filter((event) => event instanceof NavigationEnd),
                debounceTime(5000) // add a 5 second debounce to prevent triggering the API too often
            )
            .subscribe(() => {
                this.loadUserPermissions(roleId, companyUniqueId);
            });
    }

    getCompanyUniqueId(): Promise<string | null | undefined> {
        return lastValueFrom(
            this.user$.pipe(
                filter((user) => !!user),
                take(1),
                map((user) => user?.companyUniqueID)
            )
        );
    }

    loadUserPermissions(roleId: string, companyUniqueId: string): void {
        Promise.all([
            lastValueFrom(
                this.featureFlagApiService
                    .getGlobalFeatureOverview()
                    .pipe(map((res) => res.data))
            ),
            lastValueFrom(
                this.permissionsApiService.getRolePermissions(
                    companyUniqueId,
                    roleId
                )
            ),
        ]).then(([globalFlags, roleBasedFlags]) => {
            const res = formatFeatureControls(globalFlags, roleBasedFlags);
            this.controls$.next(res);
        });
    }

    loadAspNetUser(): Promise<AspNetUserAlt | undefined> {
        return lastValueFrom(
            this.authService.getAspNetUser().pipe(map((res) => res.data))
        )
            .then((user) => {
                return Promise.resolve(user);
            })
            .catch(() => {
                return Promise.resolve(undefined);
            });
    }
}
