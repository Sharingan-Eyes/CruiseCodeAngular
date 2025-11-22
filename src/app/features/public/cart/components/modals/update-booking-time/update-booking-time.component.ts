import { Component, inject } from '@angular/core';
import { Cart, CartState, NewCart, TourTimes, UIState } from '@app/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import {
    BehaviorSubject,
    Subject,
    distinctUntilChanged,
    filter,
    map,
    takeUntil,
    tap,
    withLatestFrom,
} from 'rxjs';
import { FormsModule } from '@angular/forms';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { DialogModule } from 'primeng/dialog';
import { TimeFormatPipe, TimeSlotComponent } from '@app/shared';

interface ExtendedTourTimes extends TourTimes {
    disabled: boolean;
}

@Component({
    standalone: true,
    selector: 'app-update-booking-time',
    templateUrl: './update-booking-time.component.html',
    styleUrls: ['./update-booking-time.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        SelectButtonModule,
        ButtonModule,
        DividerModule,
        TagModule,
        DialogModule,
        TimeFormatPipe,
        TimeSlotComponent,
    ],
})
export class UpdateBookingTimeComponent {
    uiState = inject(UIState);
    cartState = inject(CartState);

    updateBookingTimeModal$ = this.uiState.modals$.pipe(
        map((modals) => modals.updateBookingTime),
        distinctUntilChanged()
    );
    isOpen = false;
    cartItem: NewCart | Cart | undefined = undefined;
    tourTimes: ExtendedTourTimes[] = [];
    defaultSelectedTime: TourTimes | undefined = undefined;
    selectedTime: TourTimes | undefined = undefined;
    selectedTime$ = new BehaviorSubject<TourTimes | undefined>(undefined);
    totalParticipants =
        (this.cartItem?.adults || 0) + (this.cartItem?.children || 0);
    private destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.updateBookingTimeModal$
            .pipe(
                takeUntil(this.destroyed$),
                tap((modal) => {
                    this.isOpen = modal.isOpen;
                }),
                filter((modal) => modal.isOpen),
                map((modal) => modal.context),
                withLatestFrom(this.cartState.cart$)
            )
            .subscribe(([context, cart]) => {
                this.cartItem = context?.cartItem;
                this.selectedTime = this.defaultSelectedTime =
                    context?.cartItem.availableBookingTimes?.find(
                        (tourTime) =>
                            tourTime.tourInventoryId ===
                            this.cartItem?.tourInventoryId
                    );
                const totalParticipants =
                    (this.cartItem?.adults || 0) +
                    (this.cartItem?.children || 0);
                this.totalParticipants =
                    (this.cartItem?.adults || 0) +
                    (this.cartItem?.children || 0);
                this.tourTimes =
                    context?.cartItem.availableBookingTimes?.map((time) => {
                        let toursAddedToCart: number[] = [];
                        if (cart) {
                            toursAddedToCart = Object.values(cart)
                                .filter(
                                    (item) =>
                                        item.tourInventoryId !==
                                        this.cartItem?.tourInventoryId
                                )
                                .map((item) => item.tourInventoryId);
                        }
                        return {
                            ...time,
                            disabled:
                                time.availableSeats === 0 ||
                                totalParticipants > time.availableSeats ||
                                toursAddedToCart.findIndex(
                                    (item) => item === time.tourInventoryId
                                ) >= 0,
                        };
                    }) || [];
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    selectedTimeChange(args: TourTimes): void {
        this.selectedTime = args;
        this.selectedTime$.next(this.selectedTime);
    }

    update(): void {
        if (this.cartItem && this.selectedTime) {
            this.cartState.updateItem({
                ...this.cartItem,
                bookingTime: this.selectedTime.tourInventoryTime,
                availableSeats: this.selectedTime.availableSeats,
                tourInventoryId: this.selectedTime.tourInventoryId,
            });
        }
        this.uiState.closeBookingTimeModal();
    }

    close(): void {
        this.uiState.closeBookingTimeModal();
    }
}
