import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ApiTourInventoryService,
    ApiAgentService,
    ApiB2CModifyBookingService,
    ApiFeaturesService,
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
    apiModifyBookingService = inject(ApiB2CModifyBookingService);
    apiFeaturesService = inject(ApiFeaturesService);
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
            this.apiFeaturesService.deleteGlobalFeature(
                '37125C32-70CE-4DCA-9B76-903C37D430CA'
            )
        )
            .then((res) => {
                this.result = res;
            })
            .catch((err) => {
                this.error = err;
            });
    }
}
