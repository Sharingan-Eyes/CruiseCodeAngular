import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { AgentCompanyDashboardBookingStats } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-booking-stats',
    templateUrl: './booking-stats.component.html',
    styleUrls: ['../cards-common.scss', './booking-stats.component.scss'],
    imports: [CommonModule],
})
export class BookingStatsComponent {
    @Input() bookingStats: AgentCompanyDashboardBookingStats | undefined =
        undefined;
    @Input() loading = false;
}
