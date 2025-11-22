import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable()
export class UIState {
    modals$ = new BehaviorSubject<{
        requestApiKey: {
            isOpen: boolean;
            context?: {
                isTest: boolean;
            };
        };
    }>({
        requestApiKey: {
            isOpen: false,
        },
    });

    openRequestApiKeyModal(isTest: boolean): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            requestApiKey: {
                isOpen: true,
                context: {
                    isTest,
                },
            },
        });
    }

    closeRequestApiKeyModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            requestApiKey: {
                isOpen: false,
            },
        });
    }
}
