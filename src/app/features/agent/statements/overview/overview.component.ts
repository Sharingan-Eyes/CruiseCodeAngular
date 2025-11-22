import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DividerModule } from 'primeng/divider';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TableModule } from 'primeng/table';
import { FormsModule } from '@angular/forms';
import { OverviewService } from './overview.service';
import { DropdownModule } from 'primeng/dropdown';
import { RouterModule } from '@angular/router';
import { FeatureFlagState } from '@app/core';
import { map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-overview',
    templateUrl: './overview.component.html',
    styleUrls: ['./overview.component.scss', '../../agent-dashboard.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        DividerModule,
        DropdownModule,
        ProgressSpinnerModule,
        TableModule,
    ],
    providers: [OverviewService],
})
export class OverviewComponent implements OnInit {
    overviewService = inject(OverviewService);
    featureFlagState = inject(FeatureFlagState);
    statements$ = this.overviewService.statements$;
    prodAgentFeatures$ = this.featureFlagState.prodFeatures$.pipe(
        map((prodFeatures) => prodFeatures.agent)
    );
    viewStatementEnabled$ = this.prodAgentFeatures$.pipe(
        map((features) => {
            return features['statements']['pages']['details']['isActive'];
        })
    );

    private currentYear = new Date().getFullYear();
    selectedYear = this.currentYear;
    yearOptions = Array.from(
        { length: 5 },
        (v, k) => this.currentYear - k
    ).sort((a, b) => a - b);

    ngOnInit() {
        this.overviewService.getStatementList(this.selectedYear);
    }

    onSelectedYearChange(year: number): void {
        this.overviewService.getStatementList(year);
        this.selectedYear = year;
    }
}
