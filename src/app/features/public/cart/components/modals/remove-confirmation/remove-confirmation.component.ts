import { Component, inject } from '@angular/core';
import { Cart, CartState, NewCart, UIState } from '@app/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TimeFormatPipe } from '@app/shared';
import { DialogModule } from 'primeng/dialog';
import {
    Subject,
    distinctUntilChanged,
    filter,
    map,
    takeUntil,
    tap,
} from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-remove-confirmation',
    templateUrl: './remove-confirmation.component.html',
    styleUrls: ['./remove-confirmation.component.scss'],
    imports: [CommonModule, ButtonModule, TimeFormatPipe, DialogModule],
})
export class RemoveConfirmationComponent {
    uiState = inject(UIState);
    cartState = inject(CartState);

    addConfirmationModal$ = this.uiState.modals$.pipe(
        map((modals) => modals.removeFromCartConfirmation),
        distinctUntilChanged()
    );
    isOpen = false;
    cartItem: NewCart | Cart | undefined = undefined;
    private destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.addConfirmationModal$
            .pipe(
                takeUntil(this.destroyed$),
                tap((modal) => {
                    this.isOpen = modal.isOpen;
                }),
                filter((modal) => modal.isOpen),
                map((modal) => modal.context)
            )
            .subscribe((context) => {
                this.cartItem = context?.cartItem;
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    delete(): void {
        if (this.cartItem) {
            this.cartState.deleteItem(this.cartItem.cartTourServicesId);
        }
        this.uiState.closeRemoveFromCartConfirmationModal();
    }

    close(): void {
        this.uiState.closeRemoveFromCartConfirmationModal();
    }
}
