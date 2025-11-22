import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ApiTourInventoryService,
    ApiAgentService,
    ApiCheckoutService,
    ApiAspNetUserService,
    ApiCruiseCalendarService,
    ApiDtdAssignmentService,
    ApiModifyBookingService,
} from '@app/core';
import { ButtonModule } from 'primeng/button';
import { lastValueFrom } from 'rxjs';
import { DividerModule } from 'primeng/divider';

@Component({
    standalone: true,
    selector: 'app-api',
    templateUrl: './api.component.html',
    styleUrls: ['./api.component.scss'],
    imports: [CommonModule, ButtonModule, DividerModule],
})
export class ApiComponent {
    // inject the API service here
    tourInventoryService = inject(ApiTourInventoryService);
    agentService = inject(ApiAgentService);
    apiModifyBookingService = inject(ApiModifyBookingService);
    result: any = undefined;
    error: any = undefined;

    testApi(): void {
        this.result = undefined;
        this.error = undefined;

        lastValueFrom(
            // To test API calls, replace the line below with the
            // function call you want to test with the parameters passed in,
            // everything else should work without having to be modified
            // this.tourInventoryService.getShipCompanyList()
            this.agentService.getAgentPorts(56)
        )
            .then((res) => {
                this.result = res;
            })
            .catch((err) => {
                this.error = err;
            });
    }
}
