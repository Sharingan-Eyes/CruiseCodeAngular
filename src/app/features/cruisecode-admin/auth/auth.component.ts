import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs/operators';
import { TableModule } from 'primeng/table';
import { AuthService, createClaimsTable } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-auth',
    templateUrl: './auth.component.html',
    styleUrls: ['./auth.component.scss'],
    imports: [CommonModule, TableModule],
})
export class AuthComponent {
    loginDisplay = false;
    authorized = false;

    displayedColumns: string[] = ['claim', 'value', 'description'];
    dataSource: any = [];

    authService = inject(AuthService);

    ngOnInit(): void {
        this.authService.authInProgress$
            .pipe(filter((isInProgress) => !isInProgress))
            .subscribe(() => {
                this.setLoginDisplay();
                this.getClaims(this.authService.getAccount()?.idTokenClaims);
            });
    }

    setLoginDisplay() {
        this.loginDisplay = this.authService.getAccount() != undefined;
    }

    getClaims(claims: any) {
        if (claims) {
            const claimsTable = createClaimsTable(claims);
            this.dataSource = [...claimsTable];
        }
        this.authService.getUserId();
    }
}
