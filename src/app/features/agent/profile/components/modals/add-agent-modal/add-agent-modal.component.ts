import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    ReactiveFormsModule,
    FormGroup,
    FormControl,
    Validators,
} from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { combineLatest, distinctUntilChanged, filter, map, take } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { ProfileState } from '../../../profile.state';
import { AgentProfileState } from '@app/core';

@Component({
    standalone: true,
    selector: 'app-add-agent-modal',
    templateUrl: './add-agent-modal.component.html',
    styleUrls: ['./add-agent-modal.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DialogModule,
        InputTextModule,
        ButtonModule,
    ],
})
export class AddAgentModalComponent {
    profileState = inject(ProfileState);
    agentProfileState = inject(AgentProfileState);

    addAgentModal$ = this.profileState.modals$.pipe(
        map((modals) => modals.addAgent),
        distinctUntilChanged()
    );

    activeAgents$ = this.agentProfileState.agentMappedUsersList$.pipe(
        filter((res) => !!res),
        map((result) => {
            return result.filter((agent) => agent.isActive === true);
        })
    );
    inactiveAgents$ = this.agentProfileState.agentMappedUsersList$.pipe(
        filter((res) => !!res),
        map((result) => {
            return result.filter((agent) => agent.isActive === false);
        })
    );

    isOpen$ = this.addAgentModal$.pipe(map((modal) => modal.isOpen));

    newAgentForm = new FormGroup({
        firstName: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),
        lastName: new FormControl('', {
            validators: [Validators.required, Validators.maxLength(200)],
            nonNullable: true,
        }),
        email: new FormControl('', {
            validators: [
                Validators.required,
                Validators.maxLength(200),
                Validators.email,
            ],
            nonNullable: true,
        }),
    });

    emailPresent$ = combineLatest([
        this.activeAgents$,
        this.newAgentForm.valueChanges.pipe(map((data) => data.email)),
    ]).pipe(
        map(([activeAgentEmails, userInput]) => {
            return activeAgentEmails.some(
                (activeAgent) =>
                    activeAgent.email.toLowerCase() === userInput?.toLowerCase()
            );
        })
    );

    close(): void {
        this.profileState.closeAddAgentModal();
        this.newAgentForm.reset();
    }

    addAgent(): void {
        if (!this.newAgentForm.valid) {
            Object.values(this.newAgentForm.controls).forEach((control) => {
                control.markAsTouched();
                control.markAsDirty();
            });
            return;
        }
        this.inactiveAgents$.pipe(take(1)).subscribe((inactiveAgents) => {
            if (inactiveAgents && inactiveAgents.length > 0) {
                const inactiveAgentIndex = inactiveAgents.findIndex(
                    (agent) =>
                        agent.email.toLowerCase() ===
                        this.newAgentForm.value.email?.toLowerCase()
                );
                if (inactiveAgentIndex >= 0) {
                    // if user was previously added and is inactive, reactivate them instead of
                    // adding them again
                    const userId = inactiveAgents[inactiveAgentIndex].id;
                    if (userId) {
                        this.profileState.reactivateAgent(userId, () => {
                            this.close();
                        });
                        return;
                    }
                }
                this.profileState.addAgent(this.newAgentForm.getRawValue());
            } else {
                this.profileState.addAgent(this.newAgentForm.getRawValue());
            }
        });
    }
}
