import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { NavbarComponent } from '@app/shared';
import { SidebarModule } from 'primeng/sidebar';
import { FeatureFlagState } from '@app/core';
import { Observable, combineLatest, map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-agent',
    templateUrl: './agent.component.html',
    styleUrls: ['./agent.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        FormsModule,
        ButtonModule,
        SidebarModule,
        NavbarComponent,
    ],
})
export class AgentComponent {
    featureFlagState = inject(FeatureFlagState);
    betaAgentFeatures$ = this.featureFlagState.betaFeatures$.pipe(
        map((betaFeatures) => betaFeatures.agent)
    );
    prodAgentFeatures$ = this.featureFlagState.prodFeatures$.pipe(
        map((prodFeatures) => prodFeatures.agent)
    );
    navOptions$: Observable<
        {
            displayName: string;
            path: string;
            icon: string;
        }[]
    > = combineLatest([this.betaAgentFeatures$, this.prodAgentFeatures$]).pipe(
        map(([betaAgentFeatures, prodAgentFeatures]) => {
            const coreFeatures = [
                {
                    displayName: 'Dashboard',
                    path: './dashboard',
                    icon: '/assets/icons/ic_nav_dashboard.svg',
                },
                ...(prodAgentFeatures['booking'].isActive === true &&
                prodAgentFeatures['booking']['pages']['overview']
                    ? [
                          {
                              displayName: 'Bookings',
                              path: './bookings',
                              icon: '/assets/icons/ic_nav_booking.svg',
                          },
                      ]
                    : []),
                ...(betaAgentFeatures.billings
                    ? [
                          {
                              displayName: 'Billing',
                              path: './billings',
                              icon: '/assets/icons/ic_nav_billing.svg',
                          },
                      ]
                    : []),
                ...(prodAgentFeatures['statements'].isActive === true &&
                prodAgentFeatures['statements']['pages']['overview']
                    ? [
                          {
                              displayName: 'Statements',
                              path: './statements',
                              icon: '/assets/icons/ic_nav_statement.svg',
                          },
                      ]
                    : []),
                ...(betaAgentFeatures.earnings
                    ? [
                          {
                              displayName: 'Earnings',
                              path: './earnings',
                              icon: '/assets/icons/ic_nav_earning.svg',
                          },
                      ]
                    : []),
                ...(prodAgentFeatures['cruiseCalendar'].isActive === true &&
                prodAgentFeatures['cruiseCalendar']['pages']['mainCalendar']
                    .isActive === true
                    ? [
                          {
                              displayName: 'Cruise Calendar',
                              path: './cruise-calendar',
                              icon: '/assets/icons/ic_nav_calendar.svg',
                          },
                      ]
                    : []),
                ...(betaAgentFeatures.dtd === true
                    ? [
                          {
                              displayName: 'Daily Tour Dispatch',
                              path: './dtd',
                              icon: '/assets/icons/ic_nav_earning.svg',
                          },
                      ]
                    : []),
            ];
            return coreFeatures;
        })
    );

    drawerExpanded = true;
    mobileDrawerIsOpen = false;

    toggleDrawerExpanded(): void {
        this.drawerExpanded = !this.drawerExpanded;
    }

    openMobileDrawer(): void {
        this.mobileDrawerIsOpen = true;
    }
}
