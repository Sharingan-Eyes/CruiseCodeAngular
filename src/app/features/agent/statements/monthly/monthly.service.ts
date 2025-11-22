import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StatementsService } from '../statements.service';
import { AgentBookingStatementByMonthItem } from '@app/core';

@Injectable()
export class MonthlyService {
    statementsService = inject(StatementsService);

    statementDetails$ = new BehaviorSubject<
        | {
              statements: AgentBookingStatementByMonthItem[];
              totalSalesAmount: number;
              totalEarnedCommission: number;
          }
        | undefined
    >(undefined);
    isLoading$ = new BehaviorSubject<boolean>(false);

    getStatementDetails(year: number, month: string) {
        this.isLoading$.next(true);
        return this.getStatementPeriod(year, month).then((statementPeriod) => {
            if (!statementPeriod) {
                this.isLoading$.next(false);
                return Promise.reject('Statement period not found');
            }
            return this.statementsService
                .getStatementDetails(
                    year,
                    statementPeriod.startDate,
                    statementPeriod.endDate
                )
                .then((data) => {
                    this.isLoading$.next(false);
                    if (data) {
                        this.statementDetails$.next(data);
                        return Promise.resolve(data);
                    } else {
                        this.statementDetails$.next(undefined);
                        return Promise.reject('Statement not found');
                    }
                });
        });
    }

    getStatementPeriod(
        year: number,
        month: string
    ): Promise<
        | {
              startDate: string;
              endDate: string;
          }
        | undefined
    > {
        return new Promise((resolve) => {
            const cachedStatements =
                this.statementsService.statements$.getValue();
            if (Object.prototype.hasOwnProperty.call(cachedStatements, year)) {
                const selectedStatementPeriod = cachedStatements[year]?.find(
                    (statement) =>
                        statement.month.toLowerCase() === month.toLowerCase()
                );
                if (selectedStatementPeriod) {
                    return resolve({
                        startDate: selectedStatementPeriod.startDate,
                        endDate: selectedStatementPeriod.endDate,
                    });
                } else {
                    return resolve(undefined);
                }
            } else {
                return this.statementsService
                    .getStatementList(year)
                    .then((statements) => {
                        const selectedStatementPeriod = statements?.find(
                            (statement) =>
                                statement.month.toLowerCase() ===
                                month.toLowerCase()
                        );
                        if (selectedStatementPeriod) {
                            return resolve({
                                startDate: selectedStatementPeriod.startDate,
                                endDate: selectedStatementPeriod.endDate,
                            });
                        } else {
                            return resolve(undefined);
                        }
                    });
            }
        });
    }
}
