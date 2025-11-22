import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ApiTesterModalContext {
    url: string;
    httpMethod: string;
    request?: Record<string, any>;
}

@Injectable()
export class UIState {
    loadingIndicator$ = new BehaviorSubject<boolean>(false);
    modals$ = new BehaviorSubject<{
        apiTester: {
            isOpen: boolean;
            context?: ApiTesterModalContext;
        };
    }>({
        apiTester: {
            isOpen: false,
        },
    });

    showLoadingIndicator(): void {
        this.loadingIndicator$.next(true);
    }

    hideLoadingIndicator(): void {
        this.loadingIndicator$.next(false);
    }

    openApiTesterModal(context: ApiTesterModalContext): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            apiTester: {
                isOpen: true,
                context: context,
            },
        });
    }

    closeApiTesterModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            apiTester: {
                isOpen: false,
            },
        });
    }
}
