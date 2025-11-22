import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DemoState } from '../../state';
import {
    BehaviorSubject,
    Subject,
    filter,
    lastValueFrom,
    take,
    takeUntil,
} from 'rxjs';
import { CommonModule, formatDate } from '@angular/common';
import { DividerModule } from 'primeng/divider';
import { TooltipModule } from 'primeng/tooltip';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { ButtonModule } from 'primeng/button';

@Component({
    standalone: true,
    selector: 'app-product-details',
    templateUrl: './product-details.component.html',
    styleUrls: ['./product-details.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ButtonModule,
        DividerModule,
        TooltipModule,
        ProgressSpinnerModule,
    ],
})
export class ProductDetailsComponent {
    router = inject(Router);
    activatedRoute = inject(ActivatedRoute);
    demoState = inject(DemoState);
    destroyed$ = new Subject<void>();
    status$ = new BehaviorSubject<'idle' | 'loading' | 'success' | 'error'>(
        'idle'
    );
    productDetails$ = new BehaviorSubject<any>(undefined);
    ngOnInit(): void {
        this.activatedRoute.paramMap
            .pipe(takeUntil(this.destroyed$))
            .subscribe((params) => {
                const productId = params.get('id');
                if (productId) {
                    this.loadProductDetails(productId);
                } else {
                    this.router.navigate(['../']);
                }
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    loadProductDetails(productId: string): void {
        lastValueFrom(
            this.demoState.supplier$.pipe(
                filter((supplier) => !!supplier),
                take(1)
            )
        ).then((supplier) => {
            return Promise.all([
                this.demoState.getProduct(productId),
                this.demoState.getProductAvailability({
                    supplierId: supplier.id,
                    productId: productId,
                    startDate: formatDate(new Date(), 'MM/dd/yyyy', 'en-US'),
                    endDate: formatDate(new Date(), 'MM/dd/yyyy', 'en-US'),
                }),
            ]);
        });
    }

    book(product: any): void {}
}
