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
    FeatureInsert,
    PageFeatures,
    UIState,
} from '@app/core';

@Component({
    standalone: true,
    selector: 'app-add-new-page-feature-modal',
    templateUrl: './add-new-page-feature-modal.component.html',
    styleUrls: ['./add-new-page-feature-modal.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DialogModule,
        InputTextModule,
        ButtonModule,
        InputMaskModule,
        CheckboxModule,
    ],
})
export class AddNewPageFeatureModalComponent {
    featureControlsService = inject(FeatureControlsService);
    uiState = inject(UIState);
    addNewPageFeatureModal$ = this.featureControlsService.modals$.pipe(
        map((modals) => modals.addNewPageFeature),
        distinctUntilChanged()
    );

    parentPageId$ = this.featureControlsService.modals$.pipe(
        map((modals) => {
            return modals.addNewPageFeature?.context?.page;
        }),
        distinctUntilChanged()
    );

    parentPageName$ = this.featureControlsService.modals$.pipe(
        map((modals) => {
            return modals.addNewPageFeature?.context?.pageName;
        }),
        distinctUntilChanged()
    );

    private isDestroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.parentPageId$
            .pipe(takeUntil(this.isDestroyed$))
            .subscribe((value) => {
                this.newFeatureForm
                    .get('parentPageId')
                    ?.patchValue(value?.toString() || '');
            });

        this.parentPageName$
            .pipe(takeUntil(this.isDestroyed$))
            .subscribe((value) => {
                this.newFeatureForm
                    .get('parentPageName')
                    ?.patchValue(value?.toString() || '');
            });
    }

    ngOnDestroy(): void {
        this.isDestroyed$.next();
        this.isDestroyed$.complete();
    }

    newFeatureForm = new FormGroup({
        isActive: new FormControl(true, {
            validators: [Validators.required],
            nonNullable: true,
        }),
        name: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
        parentPageName: new FormControl(
            { value: '', disabled: true },
            {
                validators: [Validators.required],
                nonNullable: true,
            }
        ),
        parentPageId: new FormControl('', {
            validators: [Validators.required],
            nonNullable: true,
        }),
    });

    isOpen$ = this.addNewPageFeatureModal$.pipe(map((modal) => modal.isOpen));
    isLoading = false;
    close(): void {
        this.newFeatureForm.reset();
        this.featureControlsService.closeAddNewFeatureForPageModal();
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
        const newPageFeature = {
            isActive: this.newFeatureForm.value.isActive || false,
            name: this.newFeatureForm.value.name || '',
            parentPageId: this.newFeatureForm.value.parentPageId || '',
            id: '',
        };
        this.isLoading = true;
        this.featureControlsService
            .addOrUpdateFeatureForPage(newPageFeature)
            .then(() => {
                this.isLoading = false;
                this.close();
            })
            .catch(() => {
                this.isLoading = false;
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.cruiseCodeAdmin.feature
                        .globalPage.title,
                    description:
                        ErrorDialogMessages.cruiseCodeAdmin.feature.globalPage
                            .description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .globalPage.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }
}
