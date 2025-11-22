import { Injectable, inject } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { StatementsService } from '../statements.service';
import { AgentBookingStatementListItem } from '@app/core';

@Injectable()
export class OverviewService {
    statementService = inject(StatementsService);

    statements$ = new BehaviorSubject<AgentBookingStatementListItem[]>([]);
    isLoading$ = new BehaviorSubject<boolean>(false);

    getStatementList(year: number): void {
        this.isLoading$.next(true);
        this.statementService.getStatementList(year).then((data) => {
            this.isLoading$.next(false);
            if (data && data.length > 0) {
                this.statements$.next(data);
            } else {
                this.statements$.next([]);
            }
        });
    }
}
