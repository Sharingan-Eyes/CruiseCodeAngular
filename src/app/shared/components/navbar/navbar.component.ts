import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, combineLatest, map, shareReplay, startWith } from 'rxjs';
import { Router, RouterModule } from '@angular/router';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { MenuModule } from 'primeng/menu';
import { BadgeModule } from 'primeng/badge';
import {
    Agent,
    AgentProfileState,
    Assets,
    AuthService,
    CartState,
    UserState,
} from '@app/core';
import { environment } from 'src/environments/environment';

@Component({
    standalone: true,
    selector: 'app-navbar',
    templateUrl: './navbar.component.html',
    styleUrls: ['./navbar.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        BadgeModule,
        DividerModule,
        ButtonModule,
        MenuModule,
    ],
})
export class NavbarComponent {
    @Input() displayCartButton = true;
    @Input() displayMenuButton = false;
    @Output() menuButtonClick = new EventEmitter<void>();
    headerLogo = `${environment.cruiseCodeApiBaseUrl}${Assets.headers.cruiseCodeLogoTransparent}`;

    authService = inject(AuthService);
    cartState = inject(CartState);
    userState = inject(UserState);
    agentProfileState = inject(AgentProfileState);
    router = inject(Router);

    cartItemsCount$ = this.cartState.cart$.pipe(
        map((cart) => Object.keys(cart.cartItems)?.length || 0)
    );
    isLoading$ = this.userState.isLoading$.pipe(startWith(true));
    isAdmin$ = this.authService.isAdmin$;
    isAgent$ = this.authService.isAgent$;
    isUser$ = this.authService.isUser$;
    agent$ = this.userState.agent$;
    user$ = this.userState.user$.pipe(
        map((user) => {
            if (!user) {
                return undefined;
            }
            if (
                ('isAdmin' in user && user.isAdmin) ||
                ('isAgent' in user && user.isAgent)
            ) {
                return {
                    displayName: `${user.firstName || ''} ${
                        user.lastName || ''
                    }`,
                    email: user.email,
                };
            } else {
                if ('firstName' in user && 'lastName' in user) {
                    return {
                        displayName: `${user.firstName || ''} ${
                            user.lastName || ''
                        }`,
                        email: user.email,
                    };
                } else {
                    return {
                        displayName: '',
                        email: '',
                    };
                }
            }
        }),
        shareReplay()
    );

    mobileMenu$: Observable<
        {
            label: string;
            escape: boolean;
            routerLink?: string;
            command?: () => void;
        }[]
    > = combineLatest([
        this.user$,
        this.isAgent$,
        this.isAdmin$,
        this.isUser$,
    ]).pipe(
        map(([user, isAgent, isAdmin, isUser]) => {
            if (user) {
                const baseAuthedContent = [
                    {
                        label: this.createMenuItemTemplate(
                            'Logout',
                            '/assets/icons/ic_nav_mobile_logout.svg'
                        ),
                        escape: false,
                        command: () => {
                            this.logout();
                        },
                    },
                    {
                        label: this.createMenuItemTemplate(
                            'Cart',
                            '/assets/icons/ic_nav_mobile_cart.svg'
                        ),
                        escape: false,
                        routerLink: '/cart',
                    },
                ];
                if (isAgent || isAdmin) {
                    return [
                        {
                            label: this.createMenuItemTemplate(
                                'Home',
                                '/assets/icons/ic_nav_mobile_home.svg'
                            ),
                            escape: false,
                            routerLink: '/agent',
                        },
                        {
                            label: this.createMenuItemTemplate(
                                'Account',
                                '/assets/icons/ic_nav_mobile_account.svg'
                            ),
                            escape: false,
                            routerLink: '/agent/profile',
                        },
                        ...baseAuthedContent,
                    ];
                } else if (isUser) {
                    return [
                        {
                            label: this.createMenuItemTemplate(
                                'Home',
                                '/assets/icons/ic_nav_mobile_home.svg'
                            ),
                            escape: false,
                            routerLink: '/user',
                        },
                        {
                            label: this.createMenuItemTemplate(
                                'Account',
                                '/assets/icons/ic_nav_mobile_account.svg'
                            ),
                            escape: false,
                            routerLink: '/user/profile',
                        },
                        ...baseAuthedContent,
                    ];
                } else {
                    return baseAuthedContent;
                }
            } else {
                return [
                    {
                        label: this.createMenuItemTemplate(
                            'Login',
                            '/assets/icons/ic_nav_mobile_account.svg'
                        ),
                        escape: false,
                        command: () => {
                            this.login();
                        },
                    },
                    {
                        label: this.createMenuItemTemplate(
                            'Cart',
                            '/assets/icons/ic_nav_mobile_cart.svg'
                        ),
                        escape: false,
                        routerLink: '/cart',
                    },
                ];
            }
        })
    );

    login(): void {
        this.authService.login();
    }

    logout(): void {
        this.authService.logout();
    }

    onMenuButtonClick(): void {
        this.menuButtonClick.emit();
    }

    private createMenuItemTemplate(name: string, imageUrl: string): string {
        return `
            <div class="menu-item-link">
                <img src="${imageUrl}" alt="${name} icon"/>
                <span>${name}</span>
            </div>
        `;
    }
}
