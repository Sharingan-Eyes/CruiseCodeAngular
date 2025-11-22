import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    ReactiveFormsModule,
    FormsModule,
    FormGroup,
    FormControl,
    Validators,
} from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import {
    CruiseCalendarState,
    DtdAssignmentDetails,
} from '../../cruise-calendar.state';
import { combineLatest, distinctUntilChanged, filter, map, take } from 'rxjs';
import { CalendarScheduleState } from 'src/app/core/state/employee';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { AuthService, DTDdockDetails } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-dock-assignment-modal',
    templateUrl: './dock-assignment-modal.component.html',
    styleUrls: ['./dock-assignment-modal.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DialogModule,
        InputTextModule,
        FormsModule,
        DropdownModule,
        ButtonModule,
    ],
})
export class DockAssignmentModalComponent {
    calendarScheduleState = inject(CalendarScheduleState);
    cruiseCalendarState = inject(CruiseCalendarState);
    authService = inject(AuthService);
    isInhouseAgent$ = this.authService.isInhouseAgent$;
    isAdmin$ = this.authService.isAdmin$;
    isEmployee$ = this.authService.isEmployee$;
    docks$ = this.calendarScheduleState.docks$;

    dockAssignmentModal$ = this.cruiseCalendarState.modals$.pipe(
        map((modals) => modals.dockAssignment),
        distinctUntilChanged()
    );

    isOpen$ = this.dockAssignmentModal$.pipe(map((modal) => modal.isOpen));
    context$ = this.dockAssignmentModal$.pipe(
        filter((modal) => modal.isOpen),
        map((modal) => modal.context)
    );
    dockId$ = this.dockAssignmentModal$.pipe(
        filter((modal) => modal.isOpen),
        map((modal) => modal.context?.dockId)
    );
    editPrivilege$ = combineLatest([
        this.isInhouseAgent$,
        this.isEmployee$,
        this.isAdmin$,
    ]).pipe(
        map(([isInhouseAgent, isEmployee, isAdmin]) => ({
            isInhouseAgent,
            isEmployee,
            isAdmin,
        }))
    );

    dockAssignmemtDetails = new FormGroup({
        companyUniqueId: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        portId: new FormControl(null, [
            Validators.required,
            Validators.maxLength(200),
        ]),
        assignmentDate: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        shipId: new FormControl('', [
            Validators.required,
            Validators.maxLength(200),
        ]),
        dockId: new FormControl(0, [
            Validators.required,
            Validators.maxLength(200),
        ]),
    });

    ngOnInit(): void {
        this.dockId$.pipe(take(1)).subscribe((newDockId) => {
            this.dockAssignmemtDetails.patchValue({
                dockId: Number(newDockId) || 0,
            });
        });
    }

    close(): void {
        this.cruiseCalendarState.closeDockAssignmentModal();
    }

    updateDtdAssignment(event: DtdAssignmentDetails): void {
        const docks = this.docks$.getValue();
        const selectedDockId = this.dockAssignmemtDetails.value.dockId;
        if (selectedDockId) {
            const selectedDock = docks.find(
                (dock) => dock.dockId === selectedDockId
            );

            const dockAssignment: DTDdockDetails = {
                companyUniqueID: event.companyUniqueID || '',
                portId: event.portId || 0,
                assignmentDate: event.assignmentDate || '',
                shipId: event.shipId || 0,
                dockId: selectedDockId,
                dockName: selectedDock?.dockName || '',
            };
            this.calendarScheduleState.updateDtdAssignment(dockAssignment);
            this.close();
        }
    }
}
