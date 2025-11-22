import { CommonModule } from '@angular/common';
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormGroup, FormControl } from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';

@Component({
    standalone: true,
    selector: 'app-report-date-picker',
    templateUrl: './report-date-picker.component.html',
    styleUrls: ['./report-date-picker.component.scss'],
    imports: [CommonModule, DropdownModule, FormsModule, CalendarModule],
})
export class ReportDatePickerComponent {
    @Input() startDate: Date | undefined;
    @Input() endDate: Date | undefined;
    @Input() filterValue: string | undefined;
    @Output() startDateChange = new EventEmitter();
    @Output() endDateChange = new EventEmitter();
    @Output() filterValueChange = new EventEmitter();

    range = new FormGroup({
        start: new FormControl<Date | null>(null),
        end: new FormControl<Date | null>(null),
    });

    // Default value for the date range
    options = [
        { name: 'Travel Date', value: 'bookingDate' },
        { name: 'Purchase Date', value: 'purchaseDate' },
    ];
    rangeDates: Date[] = [];

    ngOnChanges(): void {
        // Set initial date range values
        if (this.startDate && this.endDate) {
            this.range.controls.start.setValue(this.startDate);
            this.range.controls.end.setValue(this.endDate);
            this.rangeDates = [this.startDate, this.endDate];
        }
    }

    changeDateFilter(res: string): void {
        this.filterValueChange.emit(res);
    }

    onSelectChange(): void {
        if (this.rangeDates[1] === null) {
            return;
        } else {
            const start = this.rangeDates[0].toDateString();
            const end = this.rangeDates[1].toDateString();
            const startDate = new Date(start);
            const endDate = new Date(end);
            this.startDateChange.emit(startDate);
            this.endDateChange.emit(endDate);
        }
    }

    onInputChange(event: InputEvent): void {
        if (event.data !== 'null' && this.rangeDates?.length === 2) {
            const start = this.rangeDates[0].toDateString();
            const end = this.rangeDates[1].toDateString();
            const startDate = new Date(start);
            const endDate = new Date(end);
            this.startDateChange.emit(startDate);
            this.endDateChange.emit(endDate);
        }
    }
}
