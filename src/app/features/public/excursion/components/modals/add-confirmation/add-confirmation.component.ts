import { Component, inject } from '@angular/core';
import { Cart, NewCart, StorageService, UIState } from '@app/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TimeFormatPipe } from '@app/shared';
import { DialogModule } from 'primeng/dialog';
import { Router, RouterModule } from '@angular/router';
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
    selector: 'app-add-confirmation',
    templateUrl: './add-confirmation.component.html',
    styleUrls: ['./add-confirmation.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        TimeFormatPipe,
        DialogModule,
    ],
})
export class AddConfirmationComponent {
    uiState = inject(UIState);
    router = inject(Router);
    storageService = inject(StorageService);

    addConfirmationModal$ = this.uiState.modals$.pipe(
        map((modals) => modals.addCartConfirmation),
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

    goToCart(): void {
        this.uiState.closeAddCartConfirmationModal();
        this.router.navigate(['/cart']);
    }

    backToShopping(): void {
        this.close();
        const savedLastSearchParams =
            this.storageService.getItem('lastSearchParams');
        if (savedLastSearchParams) {
            try {
                const parsedSearchParams = JSON.parse(savedLastSearchParams);
                this.router.navigate(['/search'], {
                    queryParams: parsedSearchParams,
                });
            } catch (e) {
                this.router.navigate(['/']);
            }
        } else {
            this.router.navigate(['/']);
        }
    }

    close(): void {
        this.uiState.closeAddCartConfirmationModal();
    }
}
