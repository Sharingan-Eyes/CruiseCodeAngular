import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { HardcodeDirective } from '@app/shared';
@Component({
    standalone: true,
    selector: 'app-billings',
    templateUrl: './billings.component.html',
    styleUrls: ['../agent-dashboard.scss', './billings.component.scss'],
    imports: [CommonModule, HardcodeDirective],
})
export class BillingsComponent {}
