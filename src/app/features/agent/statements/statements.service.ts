import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, filter, lastValueFrom, map, take, tap } from 'rxjs';
import {
    AgentBookingStatementByMonthItem,
    AgentBookingStatementListItem,
    AgentProfileState,
    ApiAgentService,
    UIState,
    ErrorDialogMessages,
} from '@app/core';

@Injectable({
    providedIn: 'any',
})
export class StatementsService {
    agentService = inject(ApiAgentService);
    agentProfileState = inject(AgentProfileState);
    uiState = inject(UIState);

    statements$ = new BehaviorSubject<Record<number, any[]>>({});

    getStatementList(year: number): Promise<AgentBookingStatementListItem[]> {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.agentProfileState.agentProfile$.pipe(
                filter((agent) => agent?.partnerId != null),
                take(1)
            )
        ).then(() => {
            return lastValueFrom(
                this.agentService
                    .getAgentBookingStatementList(
                        this.agentProfileState.getPartnerId(),
                        year
                    )
                    .pipe(
                        map((res) => res.data || []),
                        tap((data) => {
                            if (data && data.length > 0) {
                                this.statements$.next({
                                    ...this.statements$.getValue(),
                                    [year]: data,
                                });
                            }
                        })
                    )
            )
                .then((res) => {
                    this.uiState.hideLoadingIndicator();
                    return res;
                })
                .catch((error) => {
                    this.uiState.openErrorDialog({
                        title: error?.errorTitle
                            ? error.errorTitle
                            : ErrorDialogMessages.agent.statements
                                  .getStatementList.title,
                        description:
                            error?.errors &&
                            Array.isArray(error.errors) &&
                            error.errors.length > 0
                                ? error.errors[0]
                                : ErrorDialogMessages.agent.statements
                                      .getStatementList.description,
                        buttons: [
                            {
                                text: ErrorDialogMessages.agent.statements
                                    .getStatementList.buttons.close,
                                isPrimary: true,
                                onClick: () => {
                                    // close dialog
                                },
                            },
                        ],
                    });

                    this.uiState.hideLoadingIndicator();
                    return error;
                });
        });
    }

    getStatementDetails(
        year: number,
        startDate: string,
        endDate: string
    ): Promise<
        | {
              statements: AgentBookingStatementByMonthItem[];
              totalSalesAmount: number;
              totalEarnedCommission: number;
          }
        | undefined
    > {
        this.uiState.showLoadingIndicator();
        return lastValueFrom(
            this.agentService
                .getAgentStatementsByMonths(
                    this.agentProfileState.getPartnerId(),
                    year,
                    startDate,
                    endDate
                )
                .pipe(
                    map((res) => {
                        if (res.data) {
                            let totalSalesAmount = 0;
                            let totalEarnedCommission = 0;
                            res.data.forEach((entry) => {
                                totalSalesAmount += entry.totalSalesAmount;
                                totalEarnedCommission +=
                                    entry.totalEarnedCommission;
                            });
                            return {
                                statements: res.data,
                                totalSalesAmount,
                                totalEarnedCommission,
                            };
                        }
                        return undefined;
                    })
                )
        )
            .then((res) => {
                this.uiState.hideLoadingIndicator();
                return res;
            })
            .catch((error) => {
                this.uiState.openErrorDialog({
                    title: error?.errorTitle
                        ? error.errorTitle
                        : ErrorDialogMessages.agent.statements
                              .getStatementDetail.title,
                    description:
                        error?.errors &&
                        Array.isArray(error.errors) &&
                        error.errors.length > 0
                            ? error.errors[0]
                            : ErrorDialogMessages.agent.statements
                                  .getStatementDetail.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.agent.statements
                                .getStatementDetail.buttons.close,
                            isPrimary: true,
                            onClick: () => {
                                // close dialog
                            },
                        },
                    ],
                });
                this.uiState.hideLoadingIndicator();
                return error;
            });
    }
}
