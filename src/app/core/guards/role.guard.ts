import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { AuthService } from '../services';
import { roles } from 'src/app/auth-config';

export const canActivate: CanActivateFn = (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    return authService.authInProgress$.pipe(
        filter((isInProgress) => !isInProgress),
        map(() => {
            const expectedRole = route.data['expectedRole'] as string[];
            const overrideRole = route.data['overrideRole'] as string[];
            const account = authService.getAccount();
            let overrideRoleMatch = false;
            let expectedRoleMatch = false;

            // Override role check here
            if (overrideRole != undefined) {
                overrideRole.forEach((role) => {
                    if (account?.idTokenClaims?.[role]) {
                        overrideRoleMatch = true;
                    } else if (role === roles.User) {
                        // workaround for missing idTokenClaims when logging in via ropcFirstTimeCheckout flow
                        overrideRoleMatch =
                            account?.idTokenClaims?.['tfp'] ===
                            'B2C_1_SignInROPCFirstTimeCheckout';
                    }
                });
            }
            if (overrideRoleMatch) {
                return true;
            }

            // Expected role check here
            if (expectedRole != undefined) {
                expectedRole.forEach((role) => {
                    if (account?.idTokenClaims?.[role]) {
                        expectedRoleMatch = true;
                    } else if (role === roles.User) {
                        // workaround for missing idTokenClaims when logging in via ropcFirstTimeCheckout flow
                        expectedRoleMatch =
                            account?.idTokenClaims?.['tfp'] ===
                            'B2C_1_SignInROPCFirstTimeCheckout';
                    }
                });
            }
            if (expectedRoleMatch) {
                return true;
            }

            // redirect to home page
            router.navigate(['/']);
            return false;
        })
    );
};
