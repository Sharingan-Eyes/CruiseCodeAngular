import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourReview, TourReviewsCount } from '@app/core';
import { RatingModule } from 'primeng/rating';
import { ProgressBarModule } from 'primeng/progressbar';
import { DividerModule } from 'primeng/divider';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { ExcursionService } from '../../excursion.service';

@Component({
    standalone: true,
    selector: 'app-reviews',
    templateUrl: './reviews.component.html',
    styleUrls: ['../../excursion.scss', './reviews.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        DividerModule,
        RatingModule,
        ProgressBarModule,
    ],
})
export class ReviewsComponent {
    @Input() set reviews(value: TourReview[] | undefined | null) {
        this.allReviews = value || [];
        this.displayedReviews = [];
        if (value) {
            this.displayedReviews = value.slice(0, this.reviewLimit);
        }
    }
    @Input() set reviewsCount(value: TourReviewsCount | undefined | null) {
        this.tourReviewsCount = value;
        if (value) {
            this.formattedReviews = [
                {
                    label: '5 Stars',
                    percentage: (value.rating5 / value.totalReview) * 100,
                    count: value.rating5,
                },
                {
                    label: '4 Stars',
                    percentage: (value.rating4 / value.totalReview) * 100,
                    count: value.rating4,
                },
                {
                    label: '3 Stars',
                    percentage: (value.rating3 / value.totalReview) * 100,
                    count: value.rating3,
                },
                {
                    label: '2 Stars',
                    percentage: (value.rating2 / value.totalReview) * 100,
                    count: value.rating2,
                },
                {
                    label: '1 Star',
                    percentage: (value.rating1 / value.totalReview) * 100,
                    count: value.rating1,
                },
            ];
        } else {
            this.formattedReviews = [];
        }
    }

    excursionService = inject(ExcursionService);

    tourReviewsCount: TourReviewsCount | undefined | null = undefined;
    formattedReviews: { label: string; percentage: number; count: number }[] =
        [];

    reviewLimit = 2;
    displayedReviews: TourReview[] = [];
    allReviews: TourReview[] = [];
    showMore(): void {
        this.displayedReviews = [...this.allReviews];
    }

    writeReview(): void {
        this.excursionService.writeReview();
    }
}
