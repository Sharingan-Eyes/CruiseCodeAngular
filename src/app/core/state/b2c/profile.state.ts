import { Injectable, inject } from '@angular/core';
import {
    BehaviorSubject,
    filter,
    lastValueFrom,
    map,
    switchMap,
    take,
} from 'rxjs';
import { ApiB2CService } from '../../services';
import { UIState } from '../ui.state';
import { B2CUser } from '../../models/b2c.model';
import { ApiAspNetUserService } from '../../services/api/api-aspnetuser.service';
import { ErrorDialogMessages } from '@app/core';

@Injectable({
    providedIn: 'root',
})
export class B2CProfileState {
    apiB2CService = inject(ApiB2CService);
    aspNetUserService = inject(ApiAspNetUserService);
    uiState = inject(UIState);

    userProfile$ = new BehaviorSubject<B2CUser | undefined>(undefined);
    isLoadingProfile$ = new BehaviorSubject<boolean>(false);

    getEmail(): string | undefined {
        return this.userProfile$.getValue()?.email;
    }

    getProfile(): Promise<B2CUser | undefined> {
        if (this.isLoadingProfile$.getValue() === true) {
            return lastValueFrom(
                this.isLoadingProfile$.pipe(
                    filter((isLoading) => isLoading),
                    take(1),
                    switchMap(() => {
                        return this.userProfile$.pipe(
                            filter((profile) => !!profile),
                            take(1)
                        );
                    })
                )
            );
        }
        this.isLoadingProfile$.next(true);
        this.userProfile$.next(undefined);
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.aspNetUserService.getAspNetUser().pipe(map((res) => res.data))
        )
            .then((user) => {
                this.userProfile$.next(user);
                this.uiState.hideLoadingIndicator();
                this.isLoadingProfile$.next(false);
                return user;
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.b2c.profile.getProfileError.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.b2c.profile.getProfileError
                                  .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.b2c.profile
                                .getProfileError.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });

                this.userProfile$.next(undefined);
                this.uiState.hideLoadingIndicator();
                this.isLoadingProfile$.next(false);
                return undefined;
            });
    }

    updateProfile(profile: B2CUser): Promise<B2CUser | undefined> {
        return lastValueFrom(
            this.apiB2CService.updateB2Cuser(profile).pipe(
                map((res) => {
                    if (!res.success) {
                        throw res.error;
                    }
                    return res.data;
                })
            )
        ).then(() => {
            return this.getProfile();
        });
    }
}
