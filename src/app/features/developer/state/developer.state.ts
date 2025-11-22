import { Injectable, inject } from '@angular/core';
import { ApiConnectService, RequestedApiKey, UserState } from '@app/core';
import {
    BehaviorSubject,
    catchError,
    filter,
    forkJoin,
    lastValueFrom,
    map,
    of,
    switchMap,
    take,
} from 'rxjs';
import { ApiInformation } from '../config/api-information.config';

@Injectable()
export class DeveloperState {
    apiConnectService = inject(ApiConnectService);
    userState = inject(UserState);
    apiKeyRequests$ = new BehaviorSubject<
        (RequestedApiKey & { isTest: boolean })[]
    >([]);

    selectedApiVersion$ = new BehaviorSubject<string>(
        Object.keys(ApiInformation)[Object.keys(ApiInformation).length - 1]
    );

    loadApiKeyRequests(): void {
        this.userState.user$
            .pipe(
                map((user) => user?.id),
                filter((user) => !!user),
                take(1),
                switchMap((userId) => {
                    if (userId) {
                        return forkJoin([
                            // get test api key request (if any)
                            this.apiConnectService
                                .getApiKeyRequest(userId, true)
                                .pipe(
                                    map((res) => ({
                                        ...res,
                                        isTest: true,
                                    })),
                                    catchError((err) => {
                                        return of(undefined);
                                    })
                                ),
                            // get prod api key request (if any)
                            this.apiConnectService
                                .getApiKeyRequest(userId, false)
                                .pipe(
                                    map((res) => ({
                                        ...res,
                                        isTest: false,
                                    })),
                                    catchError((err) => {
                                        return of(undefined);
                                    })
                                ),
                        ]);
                    } else {
                        return of(undefined);
                    }
                })
            )
            .subscribe((res) => {
                const apiKeyRequests =
                    (res?.filter(
                        (request) => request != undefined
                    ) as (RequestedApiKey & { isTest: boolean })[]) || [];
                this.apiKeyRequests$.next(apiKeyRequests);
            });
    }

    generateApiKey(isTest: boolean) {
        return lastValueFrom(this.apiConnectService.generateApiKey(isTest));
    }

    updateSelectedApiVersion(apiVersion: string): void {
        this.selectedApiVersion$.next(apiVersion);
    }
}
