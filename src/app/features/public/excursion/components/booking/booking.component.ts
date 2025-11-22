import { Component, Input, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import {
    CartState,
    NavigationState,
    TourDetails,
    TourInventoryDetails,
    TourTimes,
} from '@app/core';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { SelectButtonModule } from 'primeng/selectbutton';
import { FormsModule } from '@angular/forms';
import { InputNumberModule } from 'primeng/inputnumber';
import { TagModule } from 'primeng/tag';
import { TimeFormatPipe, TimeSlotComponent } from '@app/shared';
import { BehaviorSubject, map, switchMap } from 'rxjs';
import { Router, RouterModule } from '@angular/router';
import { ExcursionService } from '../../excursion.service';

interface ExtendedTourTimes extends TourTimes {
    disabled: boolean;
}

@Component({
    standalone: true,
    selector: 'app-booking',
    templateUrl: './booking.component.html',
    styleUrls: ['../../excursion.scss', './booking.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        ButtonModule,
        InputNumberModule,
        DividerModule,
        SelectButtonModule,
        TagModule,
        TimeFormatPipe,
        TimeSlotComponent,
    ],
})
export class BookingComponent {
    @Input() details: TourDetails | undefined = undefined;
    @Input() set inventoryDetails(value: TourInventoryDetails | undefined) {
        this.inventoryDetails$.next(value);
    }
    @Input() set tourTimes(value: TourTimes[] | null | undefined) {
        this.tourTimes$.next([]);
        if (value && value.length > 0) {
            this.tourTimes$.next(
                value.map((item) => {
                    return {
                        ...item,
                        disabled: item.availableSeats <= 0,
                    };
                })
            );
        }
    }

    router = inject(Router);
    location = inject(Location);
    navigationState = inject(NavigationState);
    cartState = inject(CartState);
    excursionService = inject(ExcursionService);

    selectedTime: TourTimes | undefined = undefined;
    selectedTime$ = new BehaviorSubject<TourTimes | undefined>(undefined);
    bookingAdults = 2;
    bookingChildren = 0;
    bookingInfants = 0;

    tourTimes$ = new BehaviorSubject<ExtendedTourTimes[]>([]);
    inventoryDetails$ = new BehaviorSubject<TourInventoryDetails | undefined>(
        undefined
    );
    itemIsInCart$ = this.selectedTime$.pipe(
        switchMap((selectedTimeSlot) => {
            return this.cartState.cart$.pipe(
                map((data) => {
                    const cart = data.cartItems;
                    if (!selectedTimeSlot) {
                        return false;
                    }
                    if (!cart || Object.values(cart).length === 0) {
                        return false;
                    }
                    // local cart
                    if (cart[selectedTimeSlot.tourInventoryId]) {
                        return true;
                    }

                    // server cart
                    if (
                        Object.values(cart).find(
                            (cartItem) =>
                                cartItem.tourInventoryId ===
                                selectedTimeSlot.tourInventoryId
                        )
                    ) {
                        return true;
                    }
                    return false;
                })
            );
        })
    );

    seatLimitReached$ = new BehaviorSubject<boolean>(false);

    selectedTimeChange(args: TourTimes): void {
        this.selectedTime = args;
        this.selectedTime$.next(this.selectedTime);
        this.checkSeatLimitReached();
    }

    onBookingParticipantsUpdated(): void {
        const totalParticipants =
            this.bookingAdults | this.bookingChildren | this.bookingInfants;
        this.tourTimes$.next(
            this.tourTimes$.getValue().map((item) => {
                return {
                    ...item,
                    disabled:
                        item.availableSeats <= 0 ||
                        totalParticipants > item.availableSeats,
                };
            })
        );
        if (
            this.selectedTime &&
            totalParticipants > this.selectedTime.availableSeats
        ) {
            this.selectedTime = undefined;
            this.selectedTime$.next(this.selectedTime);
        }
        this.checkSeatLimitReached();
    }

    backToShopping(): void {
        if (this.navigationState.hasHistory()) {
            this.location.back();
        } else {
            this.router.navigate(['/']);
        }
    }

    addToCart(): void {
        const inventoryDetails = this.inventoryDetails$.getValue();
        const searchParams = this.excursionService.searchParams$.getValue();
        if (!this.details || !inventoryDetails || !this.selectedTime) {
            return;
        }

        this.cartState.addItem({
            cartTourServicesId: this.selectedTime.tourInventoryId, // default to using tourinventoryId as temporary value
            adults: this.bookingAdults,
            children: this.bookingChildren,
            infants: this.bookingInfants,
            tourInventoryId: this.selectedTime.tourInventoryId, // every time slot has a different tourInventoryId, use this instead of the one from tourInventoryDetails to get the time
            companyId: inventoryDetails.companyUniqueID, // TODO: we'll need to make sure what to pass in here with Robert
            shipCompanyId:
                searchParams && 'shipCompanyId' in searchParams
                    ? searchParams.shipCompanyId
                    : inventoryDetails.shipCompanyId,
            shipId:
                searchParams && 'shipId' in searchParams
                    ? searchParams.shipId
                    : inventoryDetails.shipId,
            isCruisePassenger: searchParams?.isArrivingByCruise || false,
            addonList: [],
            tourId: inventoryDetails.tourID,
            pickupLocationId: inventoryDetails.pickupLocationID,

            // not required by server but we need to save it locally to display on cart page
            // for not logged-in user
            tourName: inventoryDetails.tourName,
            shoppingCartImagePath: inventoryDetails.shoppingCartImagePath,
            adultPrice: inventoryDetails.adultPrice,
            childPrice: inventoryDetails.childPrice,
            bookingDate: inventoryDetails.tourInventoryDate,
            bookingTime: this.selectedTime.tourInventoryTime,
            availableSeats: this.selectedTime.availableSeats,
            availableBookingTimes: this.tourTimes$.getValue(),
        });
    }

    goToCart(): void {
        this.router.navigate(['/cart']);
    }

    private checkSeatLimitReached(): void {
        if (!this.selectedTime) {
            this.seatLimitReached$.next(false);
            return;
        }
        const totalParticipants = this.bookingAdults + this.bookingChildren;
        const totalSeats = this.selectedTime.availableSeats;
        const seatLimitReached = totalParticipants > totalSeats;
        this.seatLimitReached$.next(seatLimitReached);
    }
}
