import { Injectable, inject } from '@angular/core';
import {
    BehaviorSubject,
    Subscription,
    filter,
    lastValueFrom,
    map,
    switchMap,
    take,
    tap,
} from 'rxjs';
import {
    ApiAgentService,
    ApiCruiseCalendarService,
    ApiDtdAssignmentService,
    ApiTourInventoryService,
} from '../../services';
import { CruiseEvents, DTDdockDetails, Docks, CompanyPort } from '../../models';
import { AgentProfileState } from '../agent/profile.state';
import { UIState } from '../ui.state';

@Injectable({
    providedIn: 'root',
})
export class CalendarScheduleState {
    apiCruiseCalendarService = inject(ApiCruiseCalendarService);
    apiDtdAssignmentService = inject(ApiDtdAssignmentService);
    apiTourInventoryService = inject(ApiTourInventoryService);
    apiAgentService = inject(ApiAgentService);
    profileState = inject(AgentProfileState);
    uiState = inject(UIState);

    private calendarSubscription: Subscription | undefined;
    private dockSubscription: Subscription | undefined;
    private portSubscription: Subscription | undefined;
    private today = new Date();
    initialPort: number | undefined;

    calendarConfig$ = new BehaviorSubject<{
        startDate: Date;
        endDate: Date;
        portId: number | null;
        excludeCanceled: boolean;
    }>({
        startDate: new Date(
            this.today.getFullYear() - 1,
            this.today.getMonth(),
            1
        ),
        endDate: new Date(
            this.today.getFullYear() + 1,
            this.today.getMonth(),
            this.today.getDate()
        ),
        portId: null, // TODO: we'll need to set this up to use the correct port
        excludeCanceled: true,
    });

    calendarEvents$ = new BehaviorSubject<CruiseEvents[]>([]);
    docks$ = new BehaviorSubject<Docks[]>([]);
    ports$ = new BehaviorSubject<CompanyPort[]>([]);
    isLoading$ = new BehaviorSubject<boolean>(false);
    refreshRequestedTimestamp$ = new BehaviorSubject<number>(
        new Date().getTime()
    );

    initCalendarEvents(): void {
        if (this.calendarSubscription) {
            return;
        }

        this.calendarSubscription = this.profileState.agentProfile$
            .pipe(
                map((res) => {
                    return res?.companyUniqueId;
                }),
                filter((res) => !!res && typeof res === 'string'),
                take(1),
                switchMap((companyUniqueId) => {
                    this.calendarEvents$.next([]);
                    this.isLoading$.next(true);
                    return this.refreshRequestedTimestamp$.pipe(
                        switchMap(() => {
                            this.isLoading$.next(true);
                            return this.calendarConfig$.pipe(
                                filter(
                                    (calendarConfig) =>
                                        calendarConfig.portId !== null &&
                                        calendarConfig.portId >= 0
                                ),
                                switchMap((calendarConfig) => {
                                    this.isLoading$.next(true);
                                    return this.apiCruiseCalendarService
                                        .loadCruiseScheduleCalendar(
                                            companyUniqueId || '',
                                            this.formatDateToYYYYMMDD(
                                                calendarConfig.startDate.toLocaleDateString(
                                                    'en-US',
                                                    {
                                                        year: 'numeric',
                                                        month: '2-digit',
                                                        day: '2-digit',
                                                    }
                                                )
                                            ),
                                            this.formatDateToYYYYMMDD(
                                                calendarConfig.endDate.toLocaleDateString(
                                                    'en-US',
                                                    {
                                                        year: 'numeric',
                                                        month: '2-digit',
                                                        day: '2-digit',
                                                    }
                                                )
                                            ),
                                            calendarConfig.portId || 0,
                                            calendarConfig.excludeCanceled
                                        )
                                        .pipe(
                                            tap(() => {
                                                this.isLoading$.next(false);
                                            }),
                                            map((res) => {
                                                if (res.error) {
                                                    // display generic error dialog
                                                    this.uiState.openErrorDialog();
                                                    return [];
                                                }
                                                return res.data;
                                            })
                                        );
                                })
                            );
                        })
                    );
                })
            )
            .subscribe((calendarEvents) => {
                this.calendarEvents$.next(calendarEvents);
            });
    }

    initAgentDocks(): void {
        if (this.dockSubscription) {
            return;
        }

        this.dockSubscription = this.profileState.agentProfile$
            .pipe(
                map((res) => {
                    return res?.partnerId;
                }),
                filter((res) => !!res && typeof res === 'number'),
                take(1),
                switchMap((partnerId) => {
                    this.docks$.next([]);
                    return this.apiAgentService
                        .getAgentDocks(Number(partnerId))
                        .pipe(
                            map((res) => {
                                if (res && res.data) {
                                    return res.data.map((dock) => {
                                        return {
                                            ...dock,
                                            label: `${dock.dockName} - ${dock.portName}`,
                                        };
                                    });
                                }
                                return [];
                            })
                        );
                })
            )
            .subscribe((docks) => {
                this.docks$.next(docks);
            });
    }

    initAgentPorts(): void {
        if (this.portSubscription) {
            return;
        }

        this.portSubscription = this.profileState.agentProfile$
            .pipe(
                map((res) => {
                    return res?.companyUniqueId;
                }),
                filter((res): res is string => res != null),
                take(1),
                switchMap((companyUniqueId) => {
                    this.ports$.next([]);
                    return this.apiCruiseCalendarService
                        .getPorts(companyUniqueId)
                        .pipe(
                            map((res) => {
                                return res.data;
                            })
                        );
                })
            )
            .subscribe((ports) => {
                this.calendarConfig$.next({
                    ...this.calendarConfig$.value,
                    portId:
                        ports?.length > 0
                            ? ports.find((port) => port.isDefault === true)
                                  ?.portId || ports[0].portId
                            : 0,
                });
                this.ports$.next(ports);
            });
    }

    refreshCalendarData(): void {
        this.refreshRequestedTimestamp$.next(new Date().getTime());
    }

    updateDtdAssignment(dockAssignmemtDetails: DTDdockDetails): Promise<void> {
        return lastValueFrom(
            this.apiDtdAssignmentService
                .saveDockAssignmentDetail(
                    dockAssignmemtDetails.companyUniqueID,
                    dockAssignmemtDetails.portId,
                    dockAssignmemtDetails.assignmentDate,
                    dockAssignmemtDetails.shipId,
                    dockAssignmemtDetails.dockId
                )
                .pipe(
                    map((res) => {
                        if (!res.success) {
                            throw res.error;
                        }
                        return res.data;
                    })
                )
        ).then(() => {
            this.refreshCalendarData();
            return Promise.resolve();
        });
    }

    updatePortId(portId: number) {
        const calendarConfig = this.calendarConfig$.getValue();
        this.calendarConfig$.next({
            ...calendarConfig,
            portId: portId,
        });
    }

    updateExcludeCanceled(value: boolean) {
        const calendarConfig = this.calendarConfig$.getValue();
        this.calendarConfig$.next({
            ...calendarConfig,
            excludeCanceled: value,
        });
    }

    updateStartDate(startDate: Date) {
        const calendarConfig = this.calendarConfig$.getValue();
        this.calendarConfig$.next({
            ...calendarConfig,
            startDate: startDate,
        });
    }

    updateEndDate(endDate: Date) {
        const calendarConfig = this.calendarConfig$.getValue();
        this.calendarConfig$.next({
            ...calendarConfig,
            endDate: endDate,
        });
    }

    formatDateToYYYYMMDD(inputDate: string) {
        // Split the input date into month, day, and year components
        const [month, day, year] = inputDate.split('/');

        // Create a new date string in "YYYY-MM-DD" format
        const formattedDate = `${year}-${month}-${day}`;

        return formattedDate;
    }
}
