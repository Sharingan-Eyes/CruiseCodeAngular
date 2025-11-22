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
import { FeatureDisplayNamePipe } from './feature-displayname.pipe';
import { FormsModule } from '@angular/forms';
import { DividerModule } from 'primeng/divider';
import { ButtonModule } from 'primeng/button';
import { FeatureControlsService } from './feature-controls.service';
import {
    AddNewFeatureModalComponent,
    AddNewPageFeatureModalComponent,
    AddNewPageModalComponent,
} from './components';
import { TooltipModule } from 'primeng/tooltip';
import { RouterModule } from '@angular/router';

@Component({
    standalone: true,
    selector: 'app-feature-controls',
    templateUrl: './feature-controls.component.html',
    styleUrls: ['./feature-controls.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        DividerModule,
        ButtonModule,
        TooltipModule,
        FeatureDisplayNamePipe,

        // modals
        AddNewFeatureModalComponent,
        AddNewPageModalComponent,
        AddNewPageFeatureModalComponent,
    ],
    providers: [FeatureControlsService],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FeatureControlsComponent {
    featureFlagState = inject(FeatureFlagState);
    featureControlsService = inject(FeatureControlsService);
    uiState = inject(UIState);
    roles$ = this.featureControlsService.roles$;

    // prodFeatures$ = this.featureFlagState.prodFeatures$;
    prodFeatures$ = this.featureControlsService.features$;

    ngOnInit(): void {
        this.featureControlsService.fetchFeatureFlags();
        this.featureControlsService.fetchAllAvailableRoles();
    }

    toggleCategory(category: Feature, isActive: boolean): void {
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
    openAddNewPageForFeatureModal(feature: string, featureName: string): void {
        this.featureControlsService.openAddNewPageForFeatureModal(
            feature,
            featureName
        );
    }
    openAddNewFeatureForPageModal(page: string, pageName: string): void {
        this.featureControlsService.openAddNewFeatureForPageModal(
            page,
            pageName
        );
    }

    deleteFeature(feature: string): void {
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
