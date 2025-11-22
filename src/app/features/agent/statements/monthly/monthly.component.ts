import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { DividerModule } from 'primeng/divider';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MonthlyService } from './monthly.service';
import { ButtonModule } from 'primeng/button';
import { PaginatorModule } from 'primeng/paginator';
import { filter, take } from 'rxjs';
import { SortEvent } from 'primeng/api';
import { CcIdentificationComponent } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-monthly',
    templateUrl: './monthly.component.html',
    styleUrls: ['../../agent-dashboard.scss', './monthly.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        TableModule,
        DividerModule,
        PaginatorModule,
        CcIdentificationComponent,
    ],
    providers: [MonthlyService],
})
export class MonthlyComponent {
    activatedRoute = inject(ActivatedRoute);
    router = inject(Router);
    monthlyService = inject(MonthlyService);
    isLoading$ = this.monthlyService.isLoading$;
    statementDetails$ = this.monthlyService.statementDetails$;

    statementPeriod: { year: string; month: string } | undefined = undefined;

    first = 0;
    rows = 10;
    pageIndicator = '';
    ngOnInit() {
        const year = this.activatedRoute.snapshot.paramMap.get('year');
        const month = this.activatedRoute.snapshot.paramMap.get('month');
        if (year && month) {
            this.monthlyService.getStatementDetails(+year, month).catch(() => {
                this.navigateToStatementOverview();
            });
            this.statementPeriod = { year, month };
        } else {
            this.navigateToStatementOverview();
        }
        this.initPageIndicator();
    }

    initPageIndicator(): void {
        this.statementDetails$
            .pipe(
                filter((res) => !!res && res.statements?.length > 0),
                take(1)
            )
            .subscribe((res) => {
                const statements = res?.statements;
                if (statements) {
                    const pageCount = Math.ceil(statements.length / this.rows);
                    this.pageIndicator = `1 Of ${pageCount}`;
                }
            });
    }

    onPageChange(args: {
        page: number;
        pageCount: number;
        first: number;
    }): void {
        this.first = args.first;
        this.pageIndicator = `${args.page + 1} Of ${args.pageCount}`;
    }

    private navigateToStatementOverview(): void {
        // if user navigates to an invalid url, navigate them back to the statement overview page
        this.router.navigate(['/agent/statements']);
    }

    back() {
        this.router.navigate(['/agent/statements']);
    }

    customSort(event: SortEvent) {
        const field = event.field;
        const order = event.order;
        if (event.data && field && order) {
            if (field === 'bookingDateString') {
                // date sort
                event.data.sort((data1, data2) => {
                    const value1 = data1[field];
                    const value2 = data2[field];
                    let result = null;

                    if (value1 == null && value2 != null) result = -1;
                    else if (value1 != null && value2 == null) result = 1;
                    else if (value1 == null && value2 == null) result = 0;
                    else if (
                        typeof value1 === 'string' &&
                        typeof value2 === 'string'
                    ) {
                        result =
                            new Date(value1).getTime() -
                                new Date(value2).getTime() >
                            0
                                ? 1
                                : -1;
                    } else
                        result = value1 < value2 ? -1 : value1 > value2 ? 1 : 0;

                    return order * result;
                });
            } else {
                // normal sort
                event.data.sort((data1, data2) => {
                    const value1 = data1[field];
                    const value2 = data2[field];
                    let result = null;

                    if (value1 == null && value2 != null) result = -1;
                    else if (value1 != null && value2 == null) result = 1;
                    else if (value1 == null && value2 == null) result = 0;
                    else if (
                        typeof value1 === 'string' &&
                        typeof value2 === 'string'
                    )
                        result = value1.localeCompare(value2);
                    else
                        result = value1 < value2 ? -1 : value1 > value2 ? 1 : 0;

                    return order * result;
                });
            }
        }
    }

    viewStatement(orderID: string) {
        this.router.navigate([`/agent/bookings/${orderID}`]);
    }
}
