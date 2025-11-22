import { Route } from '@angular/router';

export const DEMO_ROUTES: Route[] = [
    {
        path: '',
        loadComponent: () =>
            import('./demo.component').then((c) => c.DemoComponent),
        children: [
            {
                path: '',
                redirectTo: 'products',
                pathMatch: 'full',
            },
            {
                path: 'products/:id',
                loadComponent: () =>
                    import(
                        './pages/product-details/product-details.component'
                    ).then((c) => c.ProductDetailsComponent),
            },
            {
                path: 'products',
                loadComponent: () =>
                    import('./pages/products/products.component').then(
                        (c) => c.ProductsComponent
                    ),
            },
        ],
    },
];
