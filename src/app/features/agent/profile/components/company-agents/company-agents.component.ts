import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputSwitchModule } from 'primeng/inputswitch';
import { Table, TableModule } from 'primeng/table';
import { DividerModule } from 'primeng/divider';
import { AgentProfileState, ApiAgentService } from '@app/core';
import { filter, map } from 'rxjs';
import { FilterService } from 'primeng/api';
import { ProfileState } from '../../profile.state';

@Component({
    standalone: true,
    selector: 'app-company-agents',
    templateUrl: './company-agents.component.html',
    styleUrls: ['./company-agents.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        InputSwitchModule,
        TableModule,
        DividerModule,
    ],
})
export class CompanyAgentsComponent {
    @ViewChild('agentsTable') agentsTable?: Table;

    agentProfileState = inject(AgentProfileState);
    apiAgentService = inject(ApiAgentService);
    tableFilterService = inject(FilterService);
    profileState = inject(ProfileState);
    isPrimaryAgent$ = this.agentProfileState.isPrimaryAgent$;
    displayIsActiveAgents = true;
    agentEmail$ = this.agentProfileState.agentProfile$.pipe(
        map((res) => {
            return res?.email.toLowerCase();
        })
    );

    agents$ = this.agentProfileState.agentMappedUsersList$.pipe(
        filter((res) => !!res),
        map((result) => {
            return result.map((element) => {
                return {
                    email: element.email,
                    isActive: element.isActive,
                    name: element.firstName + ' ' + element.lastName,
                    id: element.id,
                };
            });
        })
    );

    ngOnInit(): void {
        this.agentProfileState.getAgentMappedUsersList();
        this.setupCustomTableFilters();
    }

    ngAfterViewInit(): void {
        this.applyIsActiveFilter();
    }

    toggleDisplayIsActiveAgents(): void {
        if (this.agentsTable) {
            this.displayIsActiveAgents = !this.displayIsActiveAgents;
            this.applyIsActiveFilter();
        }
    }

    removeAgent(userId: string | null): void {
        if (!userId) {
            return;
        }
        this.profileState.removeAgent(userId);
    }

    reactivateAgent(userId: string | null): void {
        if (!userId) {
            return;
        }
        this.profileState.reactivateAgent(userId);
    }

    openAddAgentModal(): void {
        this.profileState.openAddAgentModal();
    }

    private setupCustomTableFilters(): void {
        this.tableFilterService.register(
            'containsArray',
            (
                value: string | number | boolean,
                filter: (string | number | boolean)[]
            ): boolean => {
                return filter.includes(value);
            }
        );
    }

    private applyIsActiveFilter(): void {
        if (this.agentsTable) {
            // strict equals - only display isActive = true or isActive = false
            this.agentsTable.filter(
                this.displayIsActiveAgents,
                'isActive',
                'equals'
            );
            // contains - display isActive = true or isActive = true and isActive = false
            // this.agentsTable.filter(
            //     this.displayIsActiveAgents ? [true] : [true, false],
            //     'isActive',
            //     'containsArray'
            // );
        }
    }
}
