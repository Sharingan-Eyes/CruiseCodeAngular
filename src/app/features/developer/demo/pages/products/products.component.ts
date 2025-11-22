import { Component, inject } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { DemoState } from '../../state';
import { BehaviorSubject, Subject, filter, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ButtonModule } from 'primeng/button';

@Component({
    standalone: true,
    selector: 'app-products',
    templateUrl: './products.component.html',
    styleUrls: ['./products.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        DividerModule,
        TooltipModule,
        ProgressSpinnerModule,
    ],
})
export class ProductsComponent {
    router = inject(Router);
    demoState = inject(DemoState);
    destroyed$ = new Subject<void>();
    status$ = new BehaviorSubject<'idle' | 'loading' | 'success' | 'error'>(
        'idle'
    );
    supplier$ = this.demoState.supplier$;
    products$ = new BehaviorSubject<any[]>([]);

    ngOnInit(): void {
        this.demoState.supplier$
            .pipe(
                filter((supplier) => !!supplier),
                takeUntil(this.destroyed$)
            )
            .subscribe((supplier) => {
                this.status$.next('loading');
                this.products$.next([]);
                this.demoState
                    .getProducts(supplier.id)
                    .then((products) => {
                        this.status$.next('success');
                        this.products$.next(products);
                    })
                    .catch(() => {
                        this.status$.next('error');
                    });
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    book(product: any): void {
        this.router.navigate([`./${product.id}`]);
    }
}
