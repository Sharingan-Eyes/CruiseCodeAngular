import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FeatureFlagState } from '@app/core';
import { NavbarComponent } from '@app/shared';
import { ButtonModule } from 'primeng/button';
import { SidebarModule } from 'primeng/sidebar';
import { Observable, map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-user',
    templateUrl: './user.component.html',
    styleUrls: ['./user.component.scss', './user-dashboard.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        SidebarModule,
        NavbarComponent,
    ],
})
export class UserComponent {
    featureFlagState = inject(FeatureFlagState);
    prodB2cFeatures$ = this.featureFlagState.prodFeatures$.pipe(
        map((prodFeatures) => prodFeatures.b2c)
    );
    navOptions$: Observable<
        {
            displayName: string;
            path: string;
            icon: string;
        }[]
    > = this.prodB2cFeatures$.pipe(
        map((prodB2cFeatures) => {
            return [
                {
                    displayName: 'Booking',
                    path: './booking',
                    icon: '/assets/icons/ic_nav_booking.svg',
                },
                ...(prodB2cFeatures['payments'].isActive === true &&
                prodB2cFeatures['payments']['pages']['overview'].isActive ===
                    true
                    ? [
                          {
                              displayName: 'Payment',
                              path: './payment',
                              icon: '/assets/icons/ic_nav_statement.svg',
                          },
                      ]
                    : []),
                {
                    displayName: 'Profile',
                    path: './profile',
                    icon: '/assets/icons/ic_nav_profile.svg',
                },
            ];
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
