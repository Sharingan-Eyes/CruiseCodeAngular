import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DividerModule } from 'primeng/divider';
import {
    AdvancedSearchComponent,
    BookingTableComponent,
    QuickActionsComponent,
} from './components';
import { OverviewService } from './overview.service';
import { ButtonModule } from 'primeng/button';
import { RouterModule } from '@angular/router';
import { LoaderEmbedComponent } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-overview',
    templateUrl: './overview.component.html',
    styleUrls: ['./overview.component.scss', '../../agent-dashboard.scss'],
    imports: [
        CommonModule,
        RouterModule,
        DividerModule,
        ButtonModule,
        AdvancedSearchComponent,
        BookingTableComponent,
        QuickActionsComponent,
        LoaderEmbedComponent,
    ],
    providers: [OverviewService],
})
export class OverviewComponent {
    overviewService = inject(OverviewService);
    isLoading$ = this.overviewService.isLoading$;

    ngOnInit(): void {
        this.overviewService.getAgentBookingList();
    }
}
