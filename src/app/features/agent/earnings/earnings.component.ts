import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { HardcodeDirective } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-earnings',
    templateUrl: './earnings.component.html',
    styleUrls: ['../agent-dashboard.scss', './earnings.component.scss'],
    imports: [CommonModule, HardcodeDirective],
})
export class EarningsComponent {}
