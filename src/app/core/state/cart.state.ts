import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, forkJoin, lastValueFrom, map } from 'rxjs';
import {
    AuthService,
    ApiCartService,
    StorageService,
    ApiTourInventoryService,
} from '../services';
import { Cart, NewCart } from '../models';
import { UIState } from './ui.state';
import { ErrorDialogMessages } from '@app/core';
import { environment } from 'src/environments/environment';

interface ICartState {
    config: CartConfig;
    cartItems: Record<number, Cart | NewCart>;
}

interface CartConfig {
    discountCode: string | undefined;
}
@Injectable({
    providedIn: 'root',
})
export class CartState {
    cart$ = new BehaviorSubject<ICartState>({
        config: {
            discountCode: undefined,
        },
        cartItems: {},
    });

    router = inject(Router);
    storageService = inject(StorageService);
    cartService = inject(ApiCartService);
    authService = inject(AuthService);
    apiTourInventoryService = inject(ApiTourInventoryService);
    uiState = inject(UIState);

    init(): void {
        this.syncFromLocalStorage();
        // if (this.authService.isLoggedIn()) {
        //     // TODO: removing this as this isn't consistenlty working now
        //     // this.syncFromServer();
        // } else {
        //     this.authService.user$.subscribe((user) => {
        //         if (user) {
        //             // TODO: removing this as this isn't consistenlty working now
        //             // this.syncFromServer();
        //         } else {
        //             this.syncFromLocalStorage();
        //         }
        //     });
        // }
    }

    addItem(item: NewCart): void {
        const cart = this.cart$.getValue();
        // use tourInventoryId as temporaryId when saving to local storage (set in booking component)
        if (!cart.cartItems[item.cartTourServicesId]) {
            cart.cartItems[item.cartTourServicesId] = item;
            this.cart$.next(cart);
        }
        this.syncToLocalStorage();
        // TODO: disabling API calls for now as the API isn't adding the data to the cart
        // if (this.authService.isLoggedIn()) {
        //     lastValueFrom(
        //         this.cartService
        //             .addToCart(item)
        //             .pipe(
        //                 switchMap(() =>
        //                     this.cartService
        //                         .getCart()
        //                         .pipe(map((res) => res.data))
        //                 )
        //             )
        //     ).then((res) => {
        //         this.cart$.next(
        //             res.reduce<Record<number, Cart>>((acc, curr) => {
        //                 acc[curr.cartTourServicesId] = curr;
        //                 return acc;
        //             }, {})
        //         );
        //         this.syncToLocalStorage();
        //         this.uiState.openAddCartConfirmationModal({
        //             cartItem: item,
        //         });
        //     });
        // } else {
        this.uiState.openAddCartConfirmationModal({
            cartItem: item,
        });
        // }
    }

    updateItem(item: NewCart | Cart): void {
        const cart = this.cart$.getValue();
        // use tourInventoryId as temporaryId when saving to local storage
        if (!cart.cartItems[item.cartTourServicesId]) {
            return;
        }
        cart.cartItems[item.cartTourServicesId] = item;
        this.cart$.next(cart);
        this.syncToLocalStorage();
        // TODO: disabling this for now as its not supported on the API side
        // if (this.authService.isLoggedIn() && item.cartTourServicesId) {
        //     // we're going to remove the item from cart and readd it for now
        //     // as updating a cart item isn't supported yet
        //     lastValueFrom(
        //         this.cartService
        //             .deleteFromCart(item.cartTourServicesId)
        //             .pipe(
        //                 switchMap(() =>
        //                     this.cartService
        //                         .addToCart(item as NewCart)
        //                         .pipe(
        //                             switchMap(() =>
        //                                 this.cartService
        //                                     .getCart()
        //                                     .pipe(map((res) => res.data))
        //                             )
        //                         )
        //                 )
        //             )
        //     ).then((res) => {
        //         this.cart$.next(
        //             res.reduce<Record<number, Cart>>((acc, curr) => {
        //                 acc[curr.cartTourServicesId] = curr;
        //                 return acc;
        //             }, {})
        //         );
        //         this.syncToLocalStorage();
        //     });
        // }
    }

    deleteItem(id: number): void {
        const cart = this.cart$.getValue();
        if (cart.cartItems[id]) {
            delete cart.cartItems[id];
            this.cart$.next(cart);
        }
        this.syncToLocalStorage();

        // TODO: disable API call (this works, but adding item doesn't work)
        // if (this.authService.isLoggedIn()) {
        //     lastValueFrom(
        //         this.cartService
        //             .deleteFromCart(id)
        //             .pipe(
        //                 switchMap(() =>
        //                     this.cartService
        //                         .getCart()
        //                         .pipe(map((res) => res.data))
        //                 )
        //             )
        //     ).then((res) => {
        //         this.cart$.next(
        //             res.reduce<Record<number, Cart>>((acc, curr) => {
        //                 acc[curr.cartTourServicesId] = curr;
        //                 return acc;
        //             }, {})
        //         );
        //         this.syncToLocalStorage();
        //     });
        // }
    }

    clearCart(): void {
        this.cart$.next({
            config: {
                discountCode: undefined,
            },
            cartItems: {},
        });
        this.syncToLocalStorage();
    }

    addDiscountCode(discountCode: string): void {
        const cart = this.cart$.getValue();
        this.cart$.next({
            ...cart,
            config: {
                ...cart.config,
                discountCode: discountCode,
            },
        });
        this.syncToLocalStorage();
    }

    removeDiscountCode(): void {
        const cart = this.cart$.getValue();
        this.cart$.next({
            ...cart,
            config: {
                ...cart.config,
                discountCode: undefined,
            },
        });
        this.syncToLocalStorage();
    }

    private syncToLocalStorage(): void {
        const cart = this.cart$.getValue();
        if (Object.values(cart).length > 0) {
            this.storageService.setItem('cart', JSON.stringify(cart));
        } else {
            this.storageService.removeItem('cart');
        }
    }

    private syncFromLocalStorage(): void {
        const cartStorageVersion =
            this.storageService.getItem('cartStorageVersion');
        const currentCartStorageVersion = environment.cartLocalStorageVersion;
        if (
            !cartStorageVersion ||
            (cartStorageVersion &&
                cartStorageVersion !== currentCartStorageVersion)
        ) {
            this.storageService.removeItem('cart');
            this.storageService.setItem(
                'cartStorageVersion',
                currentCartStorageVersion
            );
            return;
        }

        const storedCart = this.storageService.getItem('cart');

        if (storedCart) {
            try {
                const parsedCart = JSON.parse(storedCart) as ICartState;

                // update booking seats
                lastValueFrom(
                    forkJoin(
                        Object.values(parsedCart.cartItems)
                            .filter(
                                (tour) =>
                                    tour && tour.companyId && tour.bookingDate
                            )
                            .map((tour) => {
                                return this.apiTourInventoryService
                                    .getTourTimes(
                                        tour.companyId!,
                                        tour.tourId,
                                        null,
                                        0,
                                        tour.bookingDate!
                                    )
                                    .pipe(
                                        map((res) => {
                                            const tourDetails = res.data.find(
                                                (tourOptions) =>
                                                    tourOptions.tourInventoryId ===
                                                    tour.tourInventoryId
                                            );
                                            tour.availableSeats =
                                                tourDetails?.availableSeats;
                                            tour.availableBookingTimes =
                                                res.data;
                                            return tour;
                                        })
                                    );
                            })
                    )
                )
                    .then((updatedCartItems) => {
                        this.cart$.next({
                            ...parsedCart,
                            cartItems: updatedCartItems.reduce<
                                Record<number, Cart | NewCart>
                            >((acc, curr) => {
                                if (curr) {
                                    acc[curr.tourInventoryId] = curr;
                                }
                                return acc;
                            }, {}),
                        });
                    })
                    .catch((error) => {
                        // clear the cart if an error occurs to prevent
                        // displaying false positives to the users
                        this.uiState.openErrorDialog({
                            title: error?.errorTitle
                                ? error.errorTitle
                                : ErrorDialogMessages.general.catchAll.title,
                            description:
                                error?.errors &&
                                Array.isArray(error.errors) &&
                                error.errors.length > 0
                                    ? error.errors[0]
                                    : ErrorDialogMessages.general.catchAll
                                          .description,
                            buttons: [
                                {
                                    text: ErrorDialogMessages.general.catchAll
                                        .buttons.close,
                                    isPrimary: true,
                                    onClick: () => {
                                        // close dialog
                                    },
                                },
                            ],
                        });
                        this.storageService.removeItem('cart');
                    });
            } catch (err) {
                // error parsing stored cart, clear the cart
                // to avoid problems with it
                this.storageService.removeItem('cart');
            }
        }
    }

    private syncFromServer(): void {
        lastValueFrom(
            this.cartService.getCart().pipe(map((res) => res.data))
        ).then((data) => {
            this.cart$.next({
                // TODO: we might need to pull this config from the server
                config: {
                    discountCode: undefined,
                },
                cartItems: data,
            });
        });
    }
}
