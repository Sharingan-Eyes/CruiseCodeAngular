import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Subject, distinctUntilChanged, map, takeUntil } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { FeatureControlsService } from '../../../feature-controls.service';
import { CheckboxModule } from 'primeng/checkbox';
import { InputMaskModule } from 'primeng/inputmask';
import {
    ErrorDialogMessages,
    FeatureFlagState,
    Feature,
    PageFeatures,
    UIState,
} from '@app/core';
import { DropdownModule } from 'primeng/dropdown';
@Component({
    standalone: true,
    selector: 'app-add-new-page-modal',
    templateUrl: './add-new-page-modal.component.html',
    styleUrls: ['./add-new-page-modal.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DialogModule,
        InputTextModule,
        ButtonModule,
        InputMaskModule,
        CheckboxModule,
        DropdownModule,
    ],
})
export class AddNewPageModalComponent {
    featureControlsService = inject(FeatureControlsService);
    featureFlagState = inject(FeatureFlagState);
    uiState = inject(UIState);

    addNewPageModal$ = this.featureControlsService.modals$.pipe(
        map((modals) => modals.addNewPage),
        distinctUntilChanged()
    );

    currentPages$ = this.featureFlagState.currentPages$.pipe(
        map((data) => this.extractOptionsFromOriginalData(data))
    );

    parentFeatureId$ = this.featureControlsService.modals$.pipe(
        map((modals) => {
            return modals.addNewPage?.context?.feature;
        }),
        distinctUntilChanged()
    );

    parentFeatureName$ = this.featureControlsService.modals$.pipe(
        map((modals) => {
            return modals.addNewPage?.context?.featureName;
        }),
        distinctUntilChanged()
    );

    isOpen$ = this.addNewPageModal$.pipe(map((modal) => modal.isOpen));
    isLoading = false;

    newFeatureForm = new FormGroup({
        isActive: new FormControl(true, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        name: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
        parentFeatureName: new FormControl(
            { value: '', disabled: true },
            { validators: [Validators.required], nonNullable: true }
        ),
        parentFeatureId: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
    });

    private isDestroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.featureFlagState.initPages();

        this.parentFeatureId$
            .pipe(takeUntil(this.isDestroyed$))
            .subscribe((value) => {
                this.newFeatureForm
                    .get('parentFeatureId')
                    ?.patchValue(value?.toString() || '');
            });

        this.parentFeatureName$
            .pipe(takeUntil(this.isDestroyed$))
            .subscribe((value) => {
                this.newFeatureForm
                    .get('parentFeatureName')
                    ?.patchValue(value?.toString() || '');
            });
    }

    ngOnDestroy(): void {
        this.isDestroyed$.next();
        this.isDestroyed$.complete();
    }

    close(): void {
        this.newFeatureForm.reset();
        this.featureControlsService.closeAddNewPageForFeatureModal();
    }

    submit(): void {
        if (this.isLoading) {
            return;
        }

        if (!this.newFeatureForm.valid) {
            Object.values(this.newFeatureForm.controls).forEach((control) => {
                control.markAsDirty();
            });
            return;
        }
        const newPage = {
            isActive: this.newFeatureForm.value.isActive || false,
            name: this.newFeatureForm.value.name || '',
            parentFeatureId: this.newFeatureForm.value.parentFeatureId || '',
            id: '',
        };

        this.isLoading = true;
        this.featureControlsService
            .addOrUpdatePageForFeature(newPage)
            .then(() => {
                this.isLoading = false;
                this.close();
            })
            .catch(() => {
                this.isLoading = false;
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.cruiseCodeAdmin.feature
                        .globalFeature.title,
                    description:
                        ErrorDialogMessages.cruiseCodeAdmin.feature
                            .globalFeature.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .globalFeature.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }

    private extractOptionsFromOriginalData(data: any): Feature[] {
        // The original data is nested, so you'll need to flatten and extract the relevant information
        const flattenedData = [].concat(...data); // Flatten the nested arrays

        // Extract the "id" and "name" properties from the flattened data
        return flattenedData;
    }
}
