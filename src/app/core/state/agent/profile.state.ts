import { Injectable, inject } from '@angular/core';
import {
    BehaviorSubject,
    combineLatest,
    filter,
    lastValueFrom,
    map,
    switchMap,
    take,
} from 'rxjs';
import { ApiAgentService, ApiAspNetUserService } from '../../services';
import { Agent, B2CUser } from '../../models';
import { UIState } from '../ui.state';
import { B2CProfileState, ErrorDialogMessages } from '@app/core';

@Injectable({
    providedIn: 'root',
})
export class AgentProfileState {
    apiAgentService = inject(ApiAgentService);
    aspNetUserService = inject(ApiAspNetUserService);
    uiState = inject(UIState);

    agentProfile$ = new BehaviorSubject<Agent | undefined>(undefined);
    agentMappedUsersList$ = new BehaviorSubject<B2CUser[]>([]);
    b2cProfileState = inject(B2CProfileState);
    userProfile$ = this.b2cProfileState.userProfile$;

    isPrimaryAgent$ = combineLatest([
        this.agentProfile$,
        this.userProfile$,
    ]).pipe(
        map(([agentProfile, userProfile]) => {
            return (
                agentProfile?.email.toLowerCase() ===
                userProfile?.email.toLowerCase()
            );
        })
    );

    getAgentProfile(): Promise<Agent | undefined> {
        this.agentProfile$.next(undefined);
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiAgentService.getPartnerId().pipe(
                map((res) => res.data),
                switchMap((partnerId) => {
                    return this.apiAgentService
                        .getAgentDetails(partnerId)
                        .pipe(map((res) => res.data));
                })
            )
        )
            .then((agent) => {
                this.agentProfile$.next(agent);
                this.uiState.hideLoadingIndicator();
                return agent;
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.profile.getAgentProfile
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.profile.getAgentProfile
                                  .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .getAgentProfile.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.agentProfile$.next(undefined);
                this.uiState.hideLoadingIndicator();
                return undefined;
            });
    }

    updateAgentProfile(profile: Agent): Promise<Agent | undefined> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiAgentService.updateAgentProfile(profile).pipe(
                map((res) => {
                    if (!res.success) {
                        throw res.errors;
                    }
                    return res.data?.[0];
                })
            )
        )
            .then(() => {
                this.uiState.hideLoadingIndicator();
                return this.getAgentProfile();
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.profile.updateProfileError
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.profile
                                  .updateProfileError.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .updateProfileError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.hideLoadingIndicator();
                return undefined;
            });
    }

    getPartnerId(): number {
        const agent = this.agentProfile$.getValue();
        if (agent && agent.partnerId) {
            return agent.partnerId;
        }
        return 0;
    }

    getCompanyId(): string | undefined {
        const agent = this.agentProfile$.getValue();
        if (agent && agent.companyUniqueId) {
            return agent.companyUniqueId;
        }
        return undefined;
    }

    getAgentEmail(): string | undefined {
        const agent = this.agentProfile$.getValue();
        if (agent && agent.email) {
            return agent.email;
        }
        return undefined;
    }

    getAgentMappedUsersList(): Promise<void> {
        this.agentMappedUsersList$.next([]);
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.agentProfile$.pipe(
                filter((agent) => !!agent && agent?.partnerId != null),
                take(1),
                switchMap(() => {
                    const partnerId = this.getPartnerId();
                    return this.apiAgentService
                        .getAgentMappedUsersList(partnerId, true)
                        .pipe(map((res) => res.data));
                })
            )
        )
            .then((agentMappedUsersList) => {
                this.agentMappedUsersList$.next(agentMappedUsersList);
                this.uiState.hideLoadingIndicator();
                return;
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.profile
                              .getAgentMappedUsersList.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.profile
                                  .getAgentMappedUsersList.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .getAgentMappedUsersList.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.hideLoadingIndicator();
            });
    }

    deleteAgentMappedUser(userId: string): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiAgentService.getPartnerId().pipe(
                map((res) => res.data),
                switchMap((partnerId) => {
                    return this.apiAgentService
                        .deleteAgentMappedUser(partnerId, userId)
                        .pipe(map((res) => res.data));
                })
            )
        )
            .then(() => {
                this.getAgentMappedUsersList();
                this.uiState.hideLoadingIndicator();
                return;
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.profile
                              .deleteAgentMappedUser.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.profile
                                  .deleteAgentMappedUser.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .deleteAgentMappedUser.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.hideLoadingIndicator();
            });
    }

    setUserAgentMappingActive(
        userId: string,
        isActive: boolean
    ): Promise<void> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.apiAgentService.getPartnerId().pipe(
                map((res) => res.data),
                switchMap((partnerId) => {
                    return this.apiAgentService
                        .setUserAgentMappingActive(partnerId, userId, isActive)
                        .pipe(map((res) => res.data));
                })
            )
        )
            .then(() => {
                this.getAgentMappedUsersList();
                this.uiState.hideLoadingIndicator();
                return;
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.profile
                              .setUserAgentMappingActive.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.profile
                                  .deleteAgentMappedUser.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .setUserAgentMappingActive.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.hideLoadingIndicator();
            });
    }
}
