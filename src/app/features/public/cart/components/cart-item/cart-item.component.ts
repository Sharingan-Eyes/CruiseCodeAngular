import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { Cart, NewCart } from '@app/core';
import {
    AbstractControl,
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { TimeFormatPipe } from '@app/shared';
import { DividerModule } from 'primeng/divider';
import { InputNumberModule } from 'primeng/inputnumber';
import { CartService } from '../../cart.service';

type CartItem = Cart | (NewCart & { shipName: string | undefined });

@Component({
    standalone: true,
    selector: 'app-cart-item',
    templateUrl: './cart-item.component.html',
    styleUrls: ['./cart-item.component.scss'],
    imports: [
        ReactiveFormsModule,
        CommonModule,
        ButtonModule,
        InputTextModule,
        InputTextareaModule,
        TimeFormatPipe,
        DividerModule,
        InputNumberModule,
    ],
})
export class CartItemComponent {
    @Input() set cartItem(value: CartItem | undefined) {
        this.cart = value;
        this.editableFieldsForm.patchValue({
            adults: value?.adults || 0,
            children: value?.children || 0,
            infants: value?.infants || 0,
            leadFirstName: value?.leadFirstName || '',
            leadLastName: value?.leadLastName || '',
        });
        if (value) {
            this.cartService.addCartItemForm(
                value.cartTourServicesId,
                this.editableFieldsForm
            );
        }

        if (value?.availableSeats) {
            const fields = this.editableFieldsForm.getRawValue();
            if (fields) {
                const remainingAvailableSeats =
                    value.availableSeats -
                    (fields.adults || 0) -
                    (fields.children || 0);

                this.participantsLimit = {
                    adults: (fields.adults || 0) + remainingAvailableSeats,
                    children: (fields.children || 0) + remainingAvailableSeats,
                };
                this.checkAvailableTimes();
            }
        }
    }
    @Output() remove = new EventEmitter<void>();
    @Output() updateBookingTime = new EventEmitter<void>();
    @Output() update = new EventEmitter<CartItem>();

    cartService = inject(CartService);

    cart: CartItem | undefined = undefined;
    alternateTimeDisabled = false;

    editableFieldsForm = new FormGroup(
        {
            adults: new FormControl(0, {
                nonNullable: true,
            }),
            children: new FormControl(0, {
                nonNullable: true,
            }),
            infants: new FormControl(0, {
                nonNullable: true,
            }),
            leadFirstName: new FormControl('', {
                nonNullable: true,
                validators: [Validators.required],
            }),
            leadLastName: new FormControl('', {
                nonNullable: true,
                validators: [Validators.required],
            }),
        },
        { validators: this.totalPassengersValidator.bind(this) }
    );

    // use this to prevent users adding more users than the available seat for the tour
    participantsLimit: {
        adults: number;
        children: number;
    } = {
        adults: 0,
        children: 0,
    };

    onRemove(): void {
        this.remove.emit();
    }

    onUpdateBookingTime(): void {
        this.updateBookingTime.emit();
    }

    onLeadNameUpdated(): void {
        if (!this.cart) {
            return;
        }
        const updatedCart = {
            ...this.cart,
            ...this.editableFieldsForm.getRawValue(),
        };
        this.update.emit(updatedCart);
    }

    onBookingParticipantsUpdated(): void {
        if (!this.cart || !this.cart.availableSeats) {
            return;
        }

        const fields = this.editableFieldsForm.getRawValue();
        const remainingAvailableSeats =
            this.cart.availableSeats -
            (fields.adults || 0) -
            (fields.children || 0);

        this.participantsLimit = {
            adults: (fields.adults || 0) + remainingAvailableSeats,
            children: (fields.children || 0) + remainingAvailableSeats,
        };
        const updatedCart = {
            ...this.cart,
            ...fields,
        };

        this.update.emit(updatedCart);
        this.checkAvailableTimes();
    }

    checkAvailableTimes(): void {
        if (!this.cart) {
            this.alternateTimeDisabled = true;
            return;
        }

        if (
            !this.cart.availableBookingTimes ||
            this.cart.availableBookingTimes.filter(
                (bookingTime) => bookingTime.availableSeats > 0
            ).length === 1
        ) {
            this.alternateTimeDisabled = true;
            return;
        }
        const form = this.editableFieldsForm.getRawValue();
        const totalParticipants = form.adults + form.children;
        if (
            this.cart.availableBookingTimes.filter(
                (bookingTime) => totalParticipants <= bookingTime.availableSeats
            ).length <= 1
        ) {
            this.alternateTimeDisabled = true;
            return;
        }

        this.alternateTimeDisabled = false;
    }

    totalPassengersValidator(editableFieldsFormControl: AbstractControl) {
        const adults = editableFieldsFormControl.get('adults')?.value;
        const children = editableFieldsFormControl.get('children')?.value;
        let error = null;
        if (adults + children === 0) {
            error = { totalPassengersIsZero: true };
        }
        if (
            this.cart?.availableSeats &&
            adults + children > this.cart.availableSeats
        ) {
            error = { totalPassengersIsAboveLimit: true };
        }
        editableFieldsFormControl.get('adults')?.setErrors(error);
        editableFieldsFormControl.get('children')?.setErrors(error);
        return error;
    }
}
