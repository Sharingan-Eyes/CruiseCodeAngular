import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { NavbarComponent } from '@app/shared';
import { ButtonModule } from 'primeng/button';
import { SidebarModule } from 'primeng/sidebar';
import { ApiInformation } from './config/api-information.config';
import {
    ApiPathPipe,
    OrderByPipe,
    RequestApiKeyModalComponent,
} from './shared';
import { DeveloperState, UIState } from './state';
import { Observable, combineLatest, filter, map } from 'rxjs';
import { DropdownModule } from 'primeng/dropdown';
import { FormsModule } from '@angular/forms';

@Component({
    standalone: true,
    selector: 'app-developer',
    templateUrl: './developer.component.html',
    styleUrls: ['./developer.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        DropdownModule,
        SidebarModule,
        NavbarComponent,
        ApiPathPipe,
        OrderByPipe,
        RequestApiKeyModalComponent,
    ],
    providers: [UIState, DeveloperState],
})
export class DeveloperComponent {
    private developerState = inject(DeveloperState);
    private activatedRoute = inject(ActivatedRoute);
    private router = inject(Router);
    apiVersion$ = this.developerState.selectedApiVersion$;
    availableVersions = Object.keys(ApiInformation).map((item) => {
        return {
            label: item.replace('v', 'Version '),
            value: item,
        };
    });
    navOptions$: Observable<
        | {
              displayName: string;
              path: string;
              subNavs?: {
                  displayName: string;
                  path: string;
                  subPaths: string[];
              }[];
          }[]
    > = combineLatest([
        this.developerState.apiKeyRequests$,
        this.apiVersion$,
    ]).pipe(
        filter(([apiKeyRequests, apiVersion]) => !!apiVersion),
        map(([apiKeyRequests, apiVersion]) => {
            return [
                {
                    displayName: 'Welcome',
                    path: './welcome',
                },
                {
                    displayName: 'Getting Started',
                    path: './getting-started',
                },
                ...(apiKeyRequests.length > 0
                    ? [
                          {
                              displayName: 'Settings',
                              path: './settings',
                          },
                      ]
                    : []),
                ...(apiVersion && apiVersion in ApiInformation
                    ? [
                          {
                              displayName: 'Docs',
                              path: './docs',
                              subNavs: Object.entries(
                                  ApiInformation[apiVersion]
                              )?.map(([key, value]) => {
                                  return {
                                      displayName: value.displayName,
                                      path: `./docs/${key}`,
                                      subPaths: Object.values(value.paths)
                                          .sort(
                                              (curr, prev) =>
                                                  curr.order - prev.order
                                          )
                                          .map((api) => api.path),
                                  };
                              }),
                          },
                      ]
                    : []),
                // disabling for now until we have this ready
                // {
                //     displayName: 'Demo',
                //     path: './demo',
                //     icon: 'pi-image',
                // },
            ];
        })
    );

    drawerExpanded = true;
    mobileDrawerIsOpen = false;

    latestApiVersion =
        Object.keys(ApiInformation)[Object.keys(ApiInformation).length - 1];
    selectedApiVersion = this.latestApiVersion;

    ngOnInit(): void {
        this.developerState.loadApiKeyRequests();
        this.activatedRoute.params.subscribe((params) => {
            const availableVersions = Object.keys(ApiInformation);
            const version = params['version']?.toLowerCase() ?? 'v1';
            if (availableVersions.indexOf(version) < 0) {
                // default to latest version
                this.router.navigate([`/developer/${this.latestApiVersion}`]);
                return;
            }
            this.selectedApiVersion = version;
            this.developerState.updateSelectedApiVersion(version);
        });
    }

    toggleDrawerExpanded(): void {
        this.drawerExpanded = !this.drawerExpanded;
    }

    openMobileDrawer(): void {
        this.mobileDrawerIsOpen = true;
    }

    onSelectedVersionChange(): void {
        this.router.navigate([`/developer/${this.selectedApiVersion}`]);
    }
}
