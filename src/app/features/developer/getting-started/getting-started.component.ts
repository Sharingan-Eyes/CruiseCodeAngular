import { Component, inject } from '@angular/core';
import { UserState } from '@app/core';
import { DeveloperState, UIState } from '../state';
import { filter, map } from 'rxjs';
import { ApiInformation } from '../config/api-information.config';

@Component({
    selector: 'app-getting-started',
    templateUrl: './getting-started.component.html',
    styleUrls: ['./getting-started.component.scss'],
})
export class GettingStartedComponent {
    userState = inject(UserState);
    uiState = inject(UIState);
    developerState = inject(DeveloperState);
    user$ = this.userState.user$;
    isLoading$ = this.userState.isLoading$;

    markdownUrls$ = this.developerState.selectedApiVersion$.pipe(
        filter((apiVersion) => !!apiVersion && apiVersion in ApiInformation),
        map((apiVersion) => {
            return {
                intro: `/assets/content/${apiVersion}/getting-started/intro.md`,
                apiKey: `/assets/content/${apiVersion}/getting-started/api-key.md`,
                environmentSetup: `/assets/content/${apiVersion}/getting-started/environment-setup.md`,
            };
        })
    );
    requestProdApiKey(): void {
        this.uiState.openRequestApiKeyModal(false);
    }

    requestTestApiKey(): void {
        this.uiState.openRequestApiKeyModal(true);
    }
}
