import { formatDate } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import {
    AgentProfileState,
    ApiAgentService,
    Booking,
    UIState,
} from '@app/core';
import { BehaviorSubject, filter, lastValueFrom, map, take } from 'rxjs';
import * as XLSX from 'xlsx';
import { ErrorDialogMessages } from '@app/core';
import { Table } from 'primeng/table';

export interface AdvancedSearchFields {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    bookingNumber: string;
    orderId: string;
    fromDate: Date | null;
    toDate: Date | null;
}

const advancedSearchFieldsInitial: AdvancedSearchFields = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    bookingNumber: '',
    orderId: '',
    fromDate: null,
    toDate: null,
};

@Injectable()
export class OverviewService {
    agentService = inject(ApiAgentService);
    agentProfileState = inject(AgentProfileState);
    uiState = inject(UIState);

    bookings$ = new BehaviorSubject<Booking[]>([]);
    isLoading$ = new BehaviorSubject<boolean>(false);
    bookingTable: Table | undefined = undefined;

    quickSearch$ = new BehaviorSubject<string>('');
    isActiveFilter$ = new BehaviorSubject<boolean>(true);
    advancedSearch$ = new BehaviorSubject<AdvancedSearchFields>(
        advancedSearchFieldsInitial
    );

    setBookingTable(table: Table): void {
        this.bookingTable = table;
    }

    getAgentBookingList(): void {
        this.isLoading$.next(true);
        lastValueFrom(
            this.agentProfileState.agentProfile$.pipe(
                filter((agent) => agent?.partnerId != null),
                take(1)
            )
        ).then(() => {
            lastValueFrom(
                this.agentService
                    .getAgentBookingList(this.agentProfileState.getPartnerId())
                    .pipe(map((res) => res.data || []))
            )
                .then((data) => {
                    if (data && data.length > 0) {
                        this.bookings$.next(data);
                    } else {
                        this.bookings$.next([]);
                    }
                    this.isLoading$.next(false);
                })
                .catch((error) => {
                    this.isLoading$.next(false);
                    this.uiState.openErrorDialog({
                        title: error?.errorTitle
                            ? error.errorTitle
                            : ErrorDialogMessages.agent.manageBooking
                                  .getAgentBookingList.title,
                        description:
                            error?.errors &&
                            Array.isArray(error.errors) &&
                            error.errors.length > 0
                                ? error.errors[0]
                                : ErrorDialogMessages.agent.manageBooking
                                      .getAgentBookingList.description,
                        buttons: [
                            {
                                text: ErrorDialogMessages.agent.manageBooking
                                    .getAgentBookingList.buttons.close,
                                isPrimary: true,
                                onClick: () => {
                                    // close dialog
                                },
                            },
                        ],
                    });
                });
        });
    }

    setIsActiveFilter(isActive: boolean): void {
        this.isActiveFilter$.next(isActive);
    }

    updateQuickSearch(text: string): void {
        this.quickSearch$.next(text);
    }

    resetQuickSearch(): void {
        this.quickSearch$.next('');
    }

    updateAdvancedSearch(updatedFields: AdvancedSearchFields): void {
        this.advancedSearch$.next(updatedFields);
    }

    resetAdvancedSearch(): void {
        this.advancedSearch$.next(advancedSearchFieldsInitial);
    }

    exportExcel(): void {
        const filteredBookings =
            this.bookingTable?.filteredValue || this.bookingTable?.value || [];

        // Extracting data with selected columns and mapping column names to object keys
        const formattedBooking = filteredBookings.map((row) => {
            return {
                'Order ID': row.orderID.slice(-12),
                'Booking Number': row.bookingNumber,
                'Purchase Date': row.purchaseDateString,
                'Booking Date': row.bookingDateString,
                Tour: row.tourName,
                'First Name': row.firstName,
                'Last Name': row.lastName,
                'Guest Email': row.agentsGuestEmail || row.bookingEmail,
                'Phone Number': row.phoneNumber,
                Adults: row.adults,
                Kids: row.children,
            };
        });

        const advancedSearchParams = this.advancedSearch$.getValue();
        const worksheet = XLSX.utils.aoa_to_sheet([
            ['First Name', advancedSearchParams.firstName],
            ['Last Name', advancedSearchParams.lastName],
            ['Email', advancedSearchParams.email],
            ['Phone Number', advancedSearchParams.phone],
            ['Booking Number', advancedSearchParams.bookingNumber],
            ['Order ID', advancedSearchParams.orderId],
            [
                'Start Date',
                advancedSearchParams.fromDate &&
                    formatDate(
                        advancedSearchParams.fromDate,
                        'MM/dd/yyyy',
                        'en-US'
                    ),
            ],
            [
                'End Date',
                advancedSearchParams.toDate &&
                    formatDate(
                        advancedSearchParams.toDate,
                        'MM/dd/yyyy',
                        'en-US'
                    ),
            ],
        ]);

        // Add two empty rows between search parameter and data table beginning
        for (let i = 0; i < 2; i++) {
            XLSX.utils.sheet_add_aoa(worksheet, [[]], { origin: -1 });
        }

        XLSX.utils.sheet_add_json(worksheet, formattedBooking, { origin: -1 });

        const workbook = {
            Sheets: { data: worksheet },
            SheetNames: ['data'],
        };

        // Generating filename with timestamp
        const timestamp = this.getCurrentDateTimeStamp();
        const filename = `booking_${timestamp}.xlsx`;

        XLSX.writeFile(workbook, filename);
    }

    private getCurrentDateTimeStamp(): string {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        const hours = String(now.getHours()).padStart(2, '0');
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const seconds = String(now.getSeconds()).padStart(2, '0');
        return `${year}-${month}-${day}_${hours}-${minutes}-${seconds}`;
    }
}
