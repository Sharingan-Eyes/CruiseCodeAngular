import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiTourInventoryService, UIState } from '@app/core';
import {
    Subject,
    distinctUntilChanged,
    filter,
    lastValueFrom,
    map,
    takeUntil,
    tap,
} from 'rxjs';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { RatingModule } from 'primeng/rating';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-write-review',
    templateUrl: './write-review.component.html',
    styleUrls: ['./write-review.component.scss'],
    imports: [
        CommonModule,
        RouterModule,
        ReactiveFormsModule,
        ButtonModule,
        DialogModule,
        InputTextModule,
        InputTextareaModule,
        RatingModule,
    ],
})
export class WriteReviewComponent {
    uiState = inject(UIState);
    tourInventoryService = inject(ApiTourInventoryService);

    writeReviewModal$ = this.uiState.modals$.pipe(
        map((modals) => modals.writeReview),
        distinctUntilChanged()
    );

    isOpen = false;
    tourId: number | undefined = undefined;

    private destroyed$ = new Subject<void>();

    reviewForm = new FormGroup({
        name: new FormControl('', [Validators.required, Validators.email]),
        email: new FormControl('', Validators.required),
        review: new FormControl('', Validators.required),
        rating: new FormControl(0, Validators.required),
    });

    ngOnInit(): void {
        this.writeReviewModal$
            .pipe(
                takeUntil(this.destroyed$),
                tap((modal) => {
                    this.isOpen = modal.isOpen;
                }),
                filter((modal) => modal.isOpen),
                map((modal) => modal.context)
            )
            .subscribe((context) => {
                this.tourId = context?.tourId;
                this.reviewForm.patchValue({
                    name: context?.name || '',
                    email: context?.email || '',
                    review: '',
                    rating: 5,
                });
                this.reviewForm.markAsPristine();
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    submitReview(): void {
        if (this.reviewForm.valid && this.tourId) {
            lastValueFrom(
                this.tourInventoryService.postTourReview(
                    this.tourId,
                    this.reviewForm.getRawValue()
                )
            ).then(() => {
                this.closeModal();
            });
        } else {
            this.reviewForm.markAllAsTouched();
        }
    }

    activatedRoute = inject(ActivatedRoute);
    router = inject(Router);
    closeModal(): void {
        const routeSegments = this.activatedRoute.snapshot.url.map(
            (url) => url.path
        );
        if (routeSegments.includes('writereview')) {
            const targetRoute = routeSegments
                .filter((segment) => segment != 'writereview')
                .join('/');
            this.router.navigate([`/${targetRoute}`]);
        }
        this.uiState.closeWriteReviewModal();
    }
}
