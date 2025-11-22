import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiConnectAdminService, RequestedApiKey, UIState } from '@app/core';
import { BehaviorSubject, lastValueFrom } from 'rxjs';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { LoaderEmbedComponent } from '@app/shared';
import { ErrorDialogMessages } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-connect',
    templateUrl: './connect.component.html',
    styleUrls: ['./connect.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        TableModule,
        LoaderEmbedComponent,
    ],
})
export class ConnectComponent {
    private apiConnectAdminService = inject(ApiConnectAdminService);
    private uiState = inject(UIState);

    keyRequests$ = new BehaviorSubject<RequestedApiKey[]>([]);
    status$ = new BehaviorSubject<'idle' | 'loading' | 'error'>('idle');
    ngOnInit(): void {
        this.loadKeyRequests();
    }

    loadKeyRequests(): void {
        this.status$.next('loading');
        this.keyRequests$.next([]);
        lastValueFrom(this.apiConnectAdminService.getApiKeyRequests())
            .then((res) => {
                this.status$.next('idle');
                if (res) {
                    this.keyRequests$.next(res);
                }
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.connect
                              .loadKeyRequests.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.connect
                                  .loadKeyRequests.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.connect
                                .loadKeyRequests.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });

                this.status$.next('error');
            });
    }

    acceptRequest(keyRequestId: string): void {
        this.status$.next('loading');
        lastValueFrom(
            this.apiConnectAdminService.authorizeApiKeyRequest(keyRequestId)
        )
            .then(() => {
                this.loadKeyRequests();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.connect
                              .acceptRequest.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.connect
                                  .acceptRequest.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.connect
                                .acceptRequest.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.openErrorDialog();
            });
    }

    denyRequest(keyRequestId: string): void {
        this.status$.next('loading');
        lastValueFrom(
            this.apiConnectAdminService.denyApiKeyRequest(keyRequestId)
        )
            .then(() => {
                this.loadKeyRequests();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.connect
                              .denyRequest.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.connect
                                  .denyRequest.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.connect
                                .denyRequest.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.openErrorDialog();
            });
    }
}
