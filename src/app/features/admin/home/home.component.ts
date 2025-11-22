import { Component, OnInit, inject } from '@angular/core';
import { filter } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { AuthService, createClaimsTable } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-home',
    templateUrl: './home.component.html',
    styleUrls: ['./home.component.scss'],
    imports: [CommonModule, TableModule],
})
export class HomeComponent implements OnInit {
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
