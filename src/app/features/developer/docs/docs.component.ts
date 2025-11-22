import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiInformation } from '../config/api-information.config';
import { IApiInformation } from '../config/apis/api-information.type';
import { UIState } from './state';
import { combineLatest, filter } from 'rxjs';
import { DeveloperState } from '../state';

@Component({
    selector: 'app-docs',
    templateUrl: './docs.component.html',
    styleUrls: ['./docs.component.scss'],
})
export class DocsComponent {
    activatedRoute = inject(ActivatedRoute);
    developerState = inject(DeveloperState);
    router = inject(Router);
    uiState = inject(UIState);
    docsData:
        | {
              displayName: string;
              description: string;
              paths: Record<string, IApiInformation>;
          }
        | undefined = undefined;

    availableVersions = Object.keys(ApiInformation).map((item) => {
        return {
            label: item.replace('v', 'Version '),
            value: item,
        };
    });

    latestVersion =
        Object.keys(ApiInformation)[Object.keys(ApiInformation).length - 1];
    selectedVersion = this.latestVersion;

    ngOnInit(): void {
        combineLatest([
            this.activatedRoute.params,
            this.developerState.selectedApiVersion$,
        ])
            .pipe(
                filter(([params, apiVersion]) => {
                    return apiVersion != null;
                })
            )
            .subscribe(([params, apiVersion]) => {
                if (params['id']) {
                    this.docsData =
                        ApiInformation[apiVersion][params['id'].toLowerCase()];
                } else {
                    this.docsData =
                        ApiInformation[apiVersion][
                            Object.keys(ApiInformation[apiVersion])[0]
                        ];
                }
            });
    }

    openApiTester(apiInfo: IApiInformation): void {
        this.uiState.openApiTesterModal({
            httpMethod: apiInfo.httpMethod,
            url: apiInfo.path,
            request: apiInfo.samples.request,
        });
    }
}
