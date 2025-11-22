import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BreakpointObserver, BreakpointState } from '@angular/cdk/layout';
import { Subject, combineLatest, map, takeUntil, tap } from 'rxjs';
import { CalendarEvent, CalendarModule, CalendarView } from 'angular-calendar';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';
import {
    AgentProfileState,
    UserState,
    ApiCruiseCalendarService,
    CalendarScheduleState,
    AuthService,
} from '@app/core';
import {
    CruiseCalendarState,
    DtdAssignmentDetails,
} from './cruise-calendar.state';
import { DockAssignmentModalComponent } from './components';
import { DropdownModule } from 'primeng/dropdown';
import { LoaderEmbedComponent } from '@app/shared';

@Component({
    standalone: true,
    selector: 'app-cruise-calendar',
    templateUrl: './cruise-calendar.component.html',
    styleUrls: ['./cruise-calendar.component.scss', '../agent-dashboard.scss'],
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        CalendarModule,
        TooltipModule,
        DockAssignmentModalComponent,
        DropdownModule,
        LoaderEmbedComponent,
    ],
    providers: [CruiseCalendarState],
})
export class CruiseCalendarComponent {
    breakpointObserver = inject(BreakpointObserver);
    apiCruiseCalendar = inject(ApiCruiseCalendarService);
    profileState = inject(AgentProfileState);
    userState = inject(UserState);
    calendarScheduleState = inject(CalendarScheduleState);
    cruiseCalendarState = inject(CruiseCalendarState);
    authService = inject(AuthService);
    isInhouseAgent$ = this.authService.isInhouseAgent$;
    isEmployee$ = this.authService.isEmployee$;
    isAdmin$ = this.authService.isAdmin$;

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

    // used to trigger calendar refresh (use this.refresh$.next())
    refresh$ = new Subject<void>();

    // binded to calendar in template
    CalendarView = CalendarView;
    view: CalendarView = CalendarView.Month;
    daysInWeek = 7;
    viewDate: Date = this.setToSunday(new Date());
    selectedPort: number | null = null;

    isLoading$ = this.calendarScheduleState.isLoading$;
    calendarEvents$ = this.calendarScheduleState.calendarEvents$.pipe(
        map((res) => {
            return res.map((item) => {
                const inputString = item.title;

                // check if its in Ovation of the Seas 07:00 AM-05:00 PM format
                const regex = /(\d{2}:\d{2} [APM]{2})/g;
                // find patterns
                const matches = inputString.match(regex);
                //assign the end time to variable
                let endTime = null;
                if (matches && matches.length >= 2) {
                    endTime = matches[1]; // Assuming the second match is the end time (05:00 PM)
                }
                // use the start of the event to find dat
                const dateTimeString = item.start;
                const date = dateTimeString.split('T')[0];
                const endEvent = `${date}T${endTime}`;
                const inputDateTimeStr = endEvent;

                // Split the input string into date and time parts
                const [datePart, timePart] = inputDateTimeStr.split('T');
                const [time, ampm] = timePart.split(' ');

                // Split the date into year, month, and day
                const [year, month, day] = datePart.split('-');

                // Split the time into hours and minutes
                const [hours, minutes] = time.split(':');

                // Convert hours to 24-hour format if PM (we need to check against null times)
                const adjustedHours =
                    ampm?.toLowerCase() === 'pm'
                        ? (parseInt(hours) + 12).toString()
                        : hours;

                // Create a new Date object in the desired format "2023-09-27T07:00:00"
                const outputDateTimeStr = `${year}-${month}-${day}T${adjustedHours}:${minutes}:00`;
                const match = item.title.match(/^(.*?) - (.*?)\n(.*?)$/);
                // if there is a dock assignment
                if (item.title.includes('-') && match) {
                    const cruiseTitle = match[1].trim();
                    const dockAssignment = match[2].trim();
                    const cruiseTime = match[3].trim();
                    return {
                        id: item.id.toString(),
                        start: new Date(item.start),
                        end: new Date(outputDateTimeStr),
                        title: item.title,
                        color: {
                            primary: item.color,
                            secondary: item.backgroundColor,
                        },
                        meta: {
                            dockId: item.dockId,
                            cruiseLine: cruiseTitle,
                            cruiseTime: cruiseTime,
                            dockAssignment: dockAssignment,
                            date: date,
                            description: item.description,
                            className: item.className,
                            url: item.url,
                            portId: item.portId,
                            tourInventoryAllocatedSeats:
                                item.tourInventoryAllocatedSeats,
                            totalBooking: item.totalBooking,
                        },
                    };
                } else {
                    return {
                        id: item.id.toString(),
                        start: new Date(item.start),
                        end: new Date(outputDateTimeStr),
                        title: item.title,
                        color: {
                            primary: item.color,
                            secondary: item.backgroundColor,
                        },
                        meta: {
                            dockId: item.dockId,
                            cruiseLine: item.title.split('\n')[0],
                            cruiseTime: item.title.split('\n')[1],
                            date: date,
                            description: item.description,
                            className: item.className,
                            url: item.url,
                            portId: item.portId,
                            tourInventoryAllocatedSeats:
                                item.tourInventoryAllocatedSeats,
                            totalBooking: item.totalBooking,
                        },
                    };
                }
            });
        })
    );

    ports$ = this.calendarScheduleState.ports$.pipe(
        map((res) => {
            return res.filter((port) => port.isActive === true);
        }),
        tap((ports) => {
            if (ports.length > 0) {
                this.selectedPort =
                    ports.find((port) => port.isDefault === true)?.portId ||
                    ports[0].portId;
            }
        })
    );

    private destroy$ = new Subject<void>();

    ngAfterViewInit(): void {
        this.calendarScheduleState.initAgentPorts();
        this.calendarScheduleState.initAgentDocks();
        this.calendarScheduleState.initCalendarEvents();

        this.calendarScheduleState.calendarConfig$
            .pipe(takeUntil(this.destroy$))
            .subscribe((config) => {
                this.selectedPort = config.portId || 0;
            });
    }

    ngOnDestroy(): void {
        this.destroy$.next();
    }

    openEventModal(event: CalendarEvent): void {
        const companyUniqueId =
            this.profileState.agentProfile$.getValue()?.companyUniqueId;
        if (!companyUniqueId || !event) {
            return;
        }
        const dtdDetails: DtdAssignmentDetails = {
            companyUniqueID: companyUniqueId,
            assignmentDate: event.meta.date,
            portId: event.meta.portId,
            shipId: event.id ? +event.id : 0,
            dockId: event.meta.dockId,
            dockName: null,
            shipName: event.meta.cruiseLine,
            portName: null,
            time: event.meta.cruiseTime,
        };
        this.cruiseCalendarState.openDockAssignmentModal(dtdDetails);
    }

    setView(view: CalendarView): void {
        this.view = view;
    }

    updatePort(): void {
        if (this.selectedPort) {
            this.calendarScheduleState.updatePortId(this.selectedPort);
        }
    }

    private setToSunday(date: Date): Date {
        const day = date.getDay(),
            diff = date.getDate() - day;
        return new Date(date.setDate(diff));
    }

    // not in use right now as it messes with the start of the week
    private listenToBreakpointChange(): void {
        const CALENDAR_RESPONSIVE = {
            small: {
                breakpoint: '(max-width: 576px)',
                daysInWeek: 2,
            },
            medium: {
                breakpoint: '(max-width: 768px)',
                daysInWeek: 3,
            },
            large: {
                breakpoint: '(max-width: 1024px)',
                daysInWeek: 5,
            },
        };

        this.breakpointObserver
            .observe(
                Object.values(CALENDAR_RESPONSIVE).map(
                    ({ breakpoint }) => breakpoint
                )
            )
            .pipe(takeUntil(this.destroy$))
            .subscribe((state: BreakpointState) => {
                const foundBreakpoint = Object.values(CALENDAR_RESPONSIVE).find(
                    ({ breakpoint }) => !!state.breakpoints[breakpoint]
                );
                if (foundBreakpoint) {
                    this.daysInWeek = foundBreakpoint.daysInWeek;
                } else {
                    this.daysInWeek = 7;
                }
            });
    }
}
