import { Injectable, inject } from '@angular/core';
import {
    AgentProfileState,
    ApiAgentService,
    ApiAspNetUserService,
    ApiB2CService,
    ApiCreateB2CUserRequest,
    ConfirmationDialogMessages,
    ErrorDialogMessages,
    UIState,
} from '@app/core';
import { BehaviorSubject, lastValueFrom, map, of, switchMap, tap } from 'rxjs';

@Injectable()
export class ProfileState {
    uiState = inject(UIState);
    agentProfileState = inject(AgentProfileState);
    apiAspNetUserService = inject(ApiAspNetUserService);
    apiAgentService = inject(ApiAgentService);
    apiB2CService = inject(ApiB2CService);

    modals$ = new BehaviorSubject<{
        addAgent: {
            isOpen: boolean;
        };
    }>({
        addAgent: {
            isOpen: false,
        },
    });

    openAddAgentModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addAgent: {
                isOpen: true,
            },
        });
    }

    closeAddAgentModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addAgent: {
                isOpen: false,
            },
        });
    }

    addAgent(agent: {
        firstName: string;
        lastName: string;
        email: string;
    }): void {
        const myAgentId = this.agentProfileState.getPartnerId();
        const companyUniqueId = this.agentProfileState.getCompanyId();
        if (!myAgentId || !companyUniqueId) {
            this.uiState.openErrorDialog({
                title: ErrorDialogMessages.agent.profile.addAgentCompanyUser
                    .title,
                description:
                    ErrorDialogMessages.agent.profile.addAgentCompanyUser
                        .description,
                buttons: [
                    {
                        text: ErrorDialogMessages.agent.profile
                            .addAgentCompanyUser.buttons.close,
                        onClick: () => {},
                        isPrimary: true,
                    },
                ],
            });
            return;
        }
        this.closeAddAgentModal();
        this.uiState.showLoadingIndicator();
        lastValueFrom(
            this.apiAgentService.getAspNetUserIdByEmail(agent.email).pipe(
                map((res) => res.data),
                // get userId
                switchMap((data) => {
                    const userId = data;
                    if (userId != null) {
                        // user exists
                        return of(userId);
                    } else {
                        // TODO: Jake, verify that we're supposed to be setting the password for the user here
                        // create new user and return userId
                        const newUser: ApiCreateB2CUserRequest = {
                            id: '',
                            userName: '',
                            password: this.generateRandomPassword(), // what should this field be?
                            email: agent.email,
                            secondaryEmail: '',
                            firstName: agent.firstName,
                            lastName: agent.lastName,
                            stateName: '',
                            countryName: '',
                            isActive: true,
                            companyUniqueId: companyUniqueId,
                        };
                        return this.apiB2CService.createB2CUser(newUser).pipe(
                            map((res) => {
                                return res.data?.id;
                            }),
                            tap(() => {
                                // not sure if this is the best way?
                                this.apiAspNetUserService
                                    .sendForgotPasswordEmail(agent.email)
                                    .subscribe(() => {});
                            })
                        );
                    }
                }),
                // add userId to mapped agent
                switchMap((userId) => {
                    return this.apiAgentService.addAgentMappedUser(
                        myAgentId,
                        userId || ''
                    );
                })
            )
        )
            .then(() => {
                this.uiState.hideLoadingIndicator();
                this.agentProfileState.getAgentMappedUsersList();
            })
            .catch((error) => {
                this.uiState.hideLoadingIndicator();

                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.profile.addAgentCompanyUser
                              .title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.profile
                                  .addAgentCompanyUser.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.profile
                                .addAgentCompanyUser.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    removeAgent(userId: string): void {
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.agent.profile.removeUser.title,
            description:
                ConfirmationDialogMessages.agent.profile.removeUser.description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.agent.profile.removeUser
                        .buttons.cancel,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.agent.profile.removeUser
                        .buttons.removeUser,
                    onClick: () => {
                        if (userId != null) {
                            // if we need to completely remove an agent
                            // this.agentProfileState.deleteAgentMappedUser(
                            //     userId
                            // );

                            // this is a new method for marking the agents as inactive
                            this.agentProfileState.setUserAgentMappingActive(
                                userId,
                                false
                            );
                        }
                    },
                    isPrimary: false,
                },
            ],
        });
    }

    reactivateAgent(userId: string, onConfirm?: () => void): void {
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.agent.profile.reaactivateUser
                .title,
            description:
                ConfirmationDialogMessages.agent.profile.reaactivateUser
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.agent.profile
                        .reaactivateUser.buttons.cancel,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.agent.profile
                        .reaactivateUser.buttons.removeUser,
                    onClick: () => {
                        if (userId != null) {
                            this.agentProfileState.setUserAgentMappingActive(
                                userId,
                                true
                            );
                            if (onConfirm) {
                                onConfirm();
                            }
                        }
                    },
                    isPrimary: false,
                },
            ],
        });
    }

    generateRandomPassword() {
        const charset =
            'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%&';
        const minLength = 8;
        const maxLength = 64;

        let password = '';

        while (password.length < minLength) {
            const randomIndex = Math.floor(Math.random() * charset.length);
            password += charset[randomIndex];
        }

        return password;
    }
}
