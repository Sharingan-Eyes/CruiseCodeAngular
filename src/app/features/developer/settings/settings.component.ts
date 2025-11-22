import { Component, inject } from '@angular/core';
import { DeveloperState } from '../state';
import { BehaviorSubject, map } from 'rxjs';

type Status = 'idle' | 'loading' | 'success' | 'error';

@Component({
    selector: 'app-settings',
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.scss'],
})
export class SettingsComponent {
    developerState = inject(DeveloperState);

    apiKeyRequests$ = this.developerState.apiKeyRequests$;
    testApiKeyRequest$ = this.apiKeyRequests$.pipe(
        map((apiKeyRequests) =>
            apiKeyRequests.find((request) => request.isTest === true)
        )
    );
    prodApiKeyRequest$ = this.apiKeyRequests$.pipe(
        map((apiKeyRequests) =>
            apiKeyRequests.find((request) => request.isTest === false)
        )
    );

    generatedApiKeys$ = new BehaviorSubject<{
        testKey: string | undefined;
        prodKey: string | undefined;
    }>({
        testKey: undefined,
        prodKey: undefined,
    });

    status$ = new BehaviorSubject<{
        generateTestKey: Status;
        generateProdKey: Status;
    }>({
        generateTestKey: 'idle',
        generateProdKey: 'idle',
    });

    generateTestApiKey(): void {
        this.status$.next({
            ...this.status$.getValue(),
            generateTestKey: 'loading',
        });
        this.generatedApiKeys$.next({
            ...this.generatedApiKeys$.getValue(),
            testKey: undefined,
        });
        this.developerState
            .generateApiKey(true)
            .then((res) => {
                this.status$.next({
                    ...this.status$.getValue(),
                    generateTestKey: 'success',
                });
                this.generatedApiKeys$.next({
                    ...this.generatedApiKeys$.getValue(),
                    testKey: `${res.item1}:${res.item2}`,
                });
            })
            .catch((err) => {
                this.status$.next({
                    ...this.status$.getValue(),
                    generateTestKey: 'error',
                });
            });
    }

    generateProdApiKey(): void {
        this.status$.next({
            ...this.status$.getValue(),
            generateProdKey: 'loading',
        });
        this.generatedApiKeys$.next({
            ...this.generatedApiKeys$.getValue(),
            prodKey: undefined,
        });
        this.developerState
            .generateApiKey(false)
            .then((res) => {
                this.status$.next({
                    ...this.status$.getValue(),
                    generateProdKey: 'success',
                });
                this.generatedApiKeys$.next({
                    ...this.generatedApiKeys$.getValue(),
                    prodKey: `${res.item1}:${res.item2}`,
                });
            })
            .catch((err) => {
                this.status$.next({
                    ...this.status$.getValue(),
                    generateProdKey: 'error',
                });
            });
    }
}
