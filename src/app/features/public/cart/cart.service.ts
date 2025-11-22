import { Injectable } from '@angular/core';
import { FormGroup } from '@angular/forms';

@Injectable()
export class CartService {
    cartItemForms: Record<number, FormGroup> | undefined = undefined;

    addCartItemForm(cartItemId: number, cartForm: FormGroup): void {
        if (!this.cartItemForms) {
            this.cartItemForms = {};
        }
        this.cartItemForms[cartItemId] = cartForm;
    }

    resetCartItemForms(): void {
        this.cartItemForms = undefined;
    }

    validateCartItemForms(): void {
        if (this.cartItemForms) {
            Object.values(this.cartItemForms).forEach((cartItemForm) => {
                Object.values(cartItemForm.controls).forEach((control) => {
                    control.markAsTouched();
                    control.markAsDirty();
                });
            });
        }
    }
}
