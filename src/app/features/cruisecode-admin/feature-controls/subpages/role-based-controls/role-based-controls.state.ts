import { Injectable, inject } from '@angular/core';
import {
    ApiFeaturesService,
    Feature,
    UIState,
    ApiPermissionsService,
    UserState,
    RoleLinkingFeatureInsert,
    RoleLinkingPageInsert,
    RoleLinkingPageFeatureInsert,
    ErrorDialogMessages,
} from '@app/core';
import { BehaviorSubject, filter, lastValueFrom, take } from 'rxjs';

@Injectable()
export class RoleBasedState {
    apiFeaturesService = inject(ApiFeaturesService);
    apiPermissionsService = inject(ApiPermissionsService);
    uiState = inject(UIState);
    userState = inject(UserState);

    rolePermissions$ = new BehaviorSubject<
        | {
              roleId: string;
              permissions: Feature[];
          }
        | undefined
    >(undefined);

    fetchRolePermission(roleId: string): void {
        this.uiState.showLoadingIndicator();
        this.rolePermissions$.next(undefined);
        lastValueFrom(
            this.userState.user$.pipe(
                filter((user) => !!user),
                take(1)
            )
        ).then((user) => {
            if (user?.companyUniqueID) {
                lastValueFrom(
                    this.apiPermissionsService.getRolePermissions(
                        user.companyUniqueID,
                        roleId
                    )
                ).then((res) => {
                    this.rolePermissions$.next({
                        roleId: roleId,
                        permissions: res,
                    });
                });
            }
            this.uiState.hideLoadingIndicator();
        });
    }

    addOrUpdateFeature(newFeature: RoleLinkingFeatureInsert): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiPermissionsService.updateInsertRoleBasedFeature(newFeature)
        )
            .then(() => {
                return this.fetchRolePermission(newFeature.aspNetRoleId);
            })
            .then(() => {
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.hideLoadingIndicator();
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.feature
                              .updateFeature.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .updateFeature.description,
                    buttons: [
                        {
                            onClick: () => {},
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .updateFeature.buttons.close,
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    addOrUpdatePageForFeature(
        pageFeaturesItem: RoleLinkingPageInsert
    ): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiPermissionsService.updateInsertRoleBasedPage(
                pageFeaturesItem
            )
        )
            .then(() => {
                return this.fetchRolePermission(pageFeaturesItem.aspNetRoleId);
            })
            .then(() => {
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.hideLoadingIndicator();
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.feature.updatePage
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .updatePage.description,
                    buttons: [
                        {
                            onClick: () => {},
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .updatePage.buttons.close,
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    addOrUpdateFeatureForPage(
        newPageFeature: RoleLinkingPageFeatureInsert
    ): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiPermissionsService.updateInsertRoleBasedPageFeature(
                newPageFeature
            )
        )
            .then(() => {
                return this.fetchRolePermission(newPageFeature.aspNetRoleId);
            })
            .then(() => {
                this.uiState.hideLoadingIndicator();
                return Promise.resolve();
            })
            .catch((error) => {
                this.uiState.hideLoadingIndicator();
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.feature
                              .updatePageFeature.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .updatePageFeature.description,
                    buttons: [
                        {
                            onClick: () => {},
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .updatePageFeature.buttons.close,
                            isPrimary: true,
                        },
                    ],
                });
            });
    }
}
