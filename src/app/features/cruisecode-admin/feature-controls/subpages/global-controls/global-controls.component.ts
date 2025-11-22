import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
    ConfirmationDialogMessages,
    FeatureFlagState,
    Feature,
    Page,
    PageFeatures,
    UIState,
} from '@app/core';
import { FeatureDisplayNamePipe } from '../../feature-displayname.pipe';
import { FormsModule } from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { FeatureControlsService } from '../../feature-controls.service';
import { TooltipModule } from 'primeng/tooltip';
import { TabViewModule } from 'primeng/tabview';
import { AccordionModule } from 'primeng/accordion';
import { map } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-global-controls',
    templateUrl: './global-controls.component.html',
    styleUrls: ['./global-controls.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        DividerModule,
        ButtonModule,
        TabViewModule,
        AccordionModule,
        TooltipModule,
        FeatureDisplayNamePipe,
    ],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GlobalControlsComponent {
    featureFlagState = inject(FeatureFlagState);
    featureControlsService = inject(FeatureControlsService);
    uiState = inject(UIState);

    prodFeatures$ = this.featureControlsService.features$.pipe(
        map((features) => {
            return {
                operator: features.filter((feature) =>
                    feature.name.includes('Operator')
                ),
                guest: features.filter((feature) =>
                    feature.name.includes('Guest')
                ),
                other: features.filter(
                    (feature) =>
                        !feature.name.includes('Operator') &&
                        !feature.name.includes('Guest')
                ),
            };
        })
    );

    ngOnInit(): void {
        this.featureControlsService.fetchFeatureFlags();
    }

    toggleCategory(
        category: Feature,
        isActive: boolean,
        event: MouseEvent
    ): void {
        if (event) {
            event.stopPropagation();
        }
        this.featureControlsService.addOrUpdateFeature({
            ...category,
            isActive,
        });
    }

    togglePage(page: Page, isActive: boolean): void {
        this.featureControlsService.addOrUpdatePageForFeature({
            ...page,
            isActive,
        });
    }

    toggleFeature(pageFeature: PageFeatures, isActive: boolean): void {
        this.featureControlsService.addOrUpdateFeatureForPage({
            ...pageFeature,
            isActive,
        });
    }

    featureFlagsTrackBy(_index: number, item: { id: string }): string {
        return `${item.id}+${_index}`;
    }

    openAddNewFeatureModal(): void {
        this.featureControlsService.openAddNewFeatureModal();
    }
    openAddNewPageForFeatureModal(
        featureId: string,
        featureName: string,
        event: MouseEvent
    ): void {
        if (event) {
            event.stopPropagation();
        }
        this.featureControlsService.openAddNewPageForFeatureModal(
            featureId,
            featureName
        );
    }
    openAddNewFeatureForPageModal(pageId: string, pageName: string): void {
        this.featureControlsService.openAddNewFeatureForPageModal(
            pageId,
            pageName
        );
    }

    deleteFeature(feature: string, event: MouseEvent): void {
        if (event) {
            event.stopPropagation();
        }
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.cruiseCodeAdmin.deleteFeature
                .delete.title,
            description:
                ConfirmationDialogMessages.cruiseCodeAdmin.deleteFeature.delete
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.cruiseCodeAdmin
                        .deleteFeature.delete.buttons.backToFeatures,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.cruiseCodeAdmin
                        .deleteFeature.delete.buttons.deleteFeature,
                    onClick: () => {
                        this.featureControlsService.deleteGlobalFeature(
                            feature
                        );
                    },
                    isPrimary: false,
                },
            ],
        });
    }

    deletePage(page: string): void {
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.cruiseCodeAdmin.deletePage.delete
                .title,
            description:
                ConfirmationDialogMessages.cruiseCodeAdmin.deletePage.delete
                    .description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.cruiseCodeAdmin.deletePage
                        .delete.buttons.backToFeatures,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.cruiseCodeAdmin.deletePage
                        .delete.buttons.deletePage,
                    onClick: () => {
                        this.featureControlsService.deleteGlobalPage(page);
                    },
                    isPrimary: false,
                },
            ],
        });
    }

    deletePageFeature(pageFeature: string): void {
        this.uiState.openConfirmationDialog({
            title: ConfirmationDialogMessages.cruiseCodeAdmin.deletePageFeature
                .delete.title,
            description:
                ConfirmationDialogMessages.cruiseCodeAdmin.deletePageFeature
                    .delete.description,
            buttons: [
                {
                    text: ConfirmationDialogMessages.cruiseCodeAdmin
                        .deletePageFeature.delete.buttons.backToFeatures,
                    onClick: () => {},
                    isPrimary: true,
                },
                {
                    text: ConfirmationDialogMessages.cruiseCodeAdmin
                        .deletePageFeature.delete.buttons.deletePageFeature,
                    onClick: () => {
                        this.featureControlsService.deleteGlobalPageFeature(
                            pageFeature
                        );
                    },
                    isPrimary: false,
                },
            ],
        });
    }
}
