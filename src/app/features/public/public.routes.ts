import { Route } from '@angular/router';

export const PUBLIC_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./public.component').then((c) => c.PublicComponent),
        children: [
            {
                path: '',
                loadComponent: () =>
                    import('./home/home.component').then(
                        (c) => c.HomeComponent
                    ),
            },
            {
                path: 'search',
                loadComponent: () =>
                    import('./search/search.component').then(
                        (c) => c.SearchComponent
                    ),
                data: {
                    title: 'CruiseCode | Search Results',
                },
            },
            {
                path: 'excursion/:id',
                loadComponent: () =>
                    import('./excursion/excursion.component').then(
                        (c) => c.ExcursionComponent
                    ),
                data: {
                    title: 'CruiseCode | Excursions',
                },
            },
            {
                path: 'excursion/:id/:extras',
                loadComponent: () =>
                    import('./excursion/excursion.component').then(
                        (c) => c.ExcursionComponent
                    ),
                data: {
                    title: 'CruiseCode | Excursions',
                },
            },
            {
                path: 'cart',
                loadComponent: () =>
                    import('./cart/cart.component').then(
                        (c) => c.CartComponent
                    ),
                data: {
                    title: 'CruiseCode | Cart',
                },
            },
            {
                path: 'checkout',
                loadComponent: () =>
                    import('./checkout/checkout.component').then(
                        (c) => c.CheckoutComponent
                    ),
                data: {
                    title: 'CruiseCode | Secure Checkout',
                },
            },
            {
                path: 'confirmation/:id',
                loadComponent: () =>
                    import(
                        './booking-confirmation/booking-confirmation.component'
                    ).then((c) => c.BookingConfirmationComponent),
                data: {
                    title: 'Booking Confirmation',
                },
            },
            {
                path: 'r/:id',
                loadComponent: () =>
                    import(
                        './booking-confirmation-proxy/booking-confirmation-proxy.component'
                    ).then((c) => c.BookingConfirmationProxyComponent),
                data: {
                    title: 'Booking Confirmation',
                },
            },
        ],
    },
];
