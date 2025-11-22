import { Injectable, inject } from '@angular/core';
import {
    ApiFeaturesService,
    FeatureInsert,
    Feature,
    PageFeatureInsert,
    PageInsert,
    UIState,
    ApiPermissionsService,
    UserState,
    Role,
    ErrorDialogMessages,
} from '@app/core';
import { BehaviorSubject, filter, lastValueFrom, take } from 'rxjs';

@Injectable()
export class FeatureControlsService {
    apiFeaturesService = inject(ApiFeaturesService);
    apiPermissionsService = inject(ApiPermissionsService);
    userState = inject(UserState);
    uiState = inject(UIState);
    features$ = new BehaviorSubject<Feature[]>([]);
    roles$ = new BehaviorSubject<Role[]>([]);
    modals$ = new BehaviorSubject<{
        addNewFeature: {
            isOpen: boolean;
        };
        addNewPage: {
            isOpen: boolean;
            context?: { feature: string; featureName: string };
        };
        addNewPageFeature: {
            isOpen: boolean;
            context?: { page: string; pageName: string };
        };
    }>({
        addNewFeature: {
            isOpen: false,
        },
        addNewPage: {
            isOpen: false,
        },
        addNewPageFeature: {
            isOpen: false,
        },
    });

    fetchAllAvailableRoles(): void {
        lastValueFrom(
            this.userState.user$.pipe(
                filter((user) => !!user),
                take(1)
            )
        ).then((user) => {
            if (user?.companyUniqueID) {
                lastValueFrom(
                    this.apiPermissionsService.getAllAvailableRoles(
                        user.companyUniqueID
                    )
                ).then((res) => {
                    this.roles$.next(
                        res.data.sort((a, b) => (a.name > b.name ? 1 : -1))
                    );
                });
            }
        });
    }

    fetchFeatureFlags(): void {
        this.uiState.showLoadingIndicator();
        lastValueFrom(this.apiFeaturesService.getGlobalFeatureOverview())
            .then((res) => {
                this.features$.next(
                    res.data
                        ?.sort((a, b) => (a.name > b.name ? 1 : -1))
                        .map((feat) => {
                            return {
                                ...feat,
                                pages: feat.pages
                                    .sort((a, b) => (a.name > b.name ? 1 : -1))
                                    .map((page) => {
                                        return {
                                            ...page,
                                            pageFeatures:
                                                page.pageFeatures?.sort(
                                                    (a, b) =>
                                                        a.name > b.name ? 1 : -1
                                                ) || [],
                                        };
                                    }),
                            };
                        })
                );
                this.uiState.hideLoadingIndicator();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.cruiseCodeAdmin.feature
                              .fetchFeatureFlags.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .fetchFeatureFlags.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .fetchFeatureFlags.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });

                this.uiState.hideLoadingIndicator();
                // TODO: display error popup
            });
    }

    openAddNewFeatureModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addNewFeature: {
                isOpen: true,
            },
        });
    }

    closeAddNewFeatureModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addNewFeature: {
                isOpen: false,
            },
        });
    }

    openAddNewPageForFeatureModal(feature: string, featureName: string): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addNewPage: {
                isOpen: true,
                context: { feature: feature, featureName: featureName },
            },
        });
    }

    closeAddNewPageForFeatureModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addNewPage: {
                isOpen: false,
            },
        });
    }

    openAddNewFeatureForPageModal(page: string, pageName: string): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addNewPageFeature: {
                isOpen: true,
                context: { page: page, pageName: pageName },
            },
        });
    }

    closeAddNewFeatureForPageModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addNewPageFeature: {
                isOpen: false,
            },
        });
    }

    addOrUpdateFeature(newFeature: FeatureInsert): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiFeaturesService.updateInsertGlobalFeature(newFeature)
        )
            .then(() => {
                return this.fetchFeatureFlags();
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

    addOrUpdatePageForFeature(pageFeaturesItem: PageInsert): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiFeaturesService.updateInsertGlobalPage(pageFeaturesItem)
        )
            .then(() => {
                return this.fetchFeatureFlags();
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

    addOrUpdateFeatureForPage(newFeature: PageFeatureInsert): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiFeaturesService.updateInsertGlobalPageFeature(newFeature)
        )
            .then(() => {
                return this.fetchFeatureFlags();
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

    deleteGlobalFeature(globalFeatureId: string): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiFeaturesService.deleteGlobalFeature(globalFeatureId)
        )
            .then(() => {
                return this.fetchFeatureFlags();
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
                              .deleteFeature.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .deleteFeature.description,
                    buttons: [
                        {
                            onClick: () => {},
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .deleteFeature.buttons.close,
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    deleteGlobalPage(globalPageId: string): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiFeaturesService.deleteGlobalPage(globalPageId)
        )
            .then(() => {
                return this.fetchFeatureFlags();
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
                        : ErrorDialogMessages.cruiseCodeAdmin.feature.deletePage
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .deletePage.description,
                    buttons: [
                        {
                            onClick: () => {},
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .deletePage.buttons.close,
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    deleteGlobalPageFeature(globalFeatureId: string): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiFeaturesService.deleteGlobalPageFeature(globalFeatureId)
        )
            .then(() => {
                return this.fetchFeatureFlags();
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
                              .deletePageFeature.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.cruiseCodeAdmin.feature
                                  .deletePageFeature.description,
                    buttons: [
                        {
                            onClick: () => {},
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .deletePageFeature.buttons.close,
                            isPrimary: true,
                        },
                    ],
                });
            });
    }
}
