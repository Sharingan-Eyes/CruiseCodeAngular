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
import { distinctUntilChanged, map } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { FeatureControlsService } from '../../../feature-controls.service';
import { CheckboxModule } from 'primeng/checkbox';
import { InputMaskModule } from 'primeng/inputmask';
import { ErrorDialogMessages, FeatureInsert, UIState } from '@app/core';
@Component({
    standalone: true,
    selector: 'app-add-new-feature-modal',
    templateUrl: './add-new-feature-modal.component.html',
    styleUrls: ['./add-new-feature-modal.component.scss'],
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
export class AddNewFeatureModalComponent {
    featureControlsService = inject(FeatureControlsService);
    uiState = inject(UIState);
    addNewFeatureModal$ = this.featureControlsService.modals$.pipe(
        map((modals) => modals.addNewFeature),
        distinctUntilChanged()
    );

    isOpen$ = this.addNewFeatureModal$.pipe(map((modal) => modal.isOpen));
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
    });

    close(): void {
        this.newFeatureForm.reset();
        this.featureControlsService.closeAddNewFeatureModal();
    }

    submitNewFeature(): void {
        if (this.isLoading) {
            return;
        }
        if (!this.newFeatureForm.valid) {
            Object.values(this.newFeatureForm.controls).forEach((control) => {
                control.markAsDirty();
            });
            return;
        }
        const newFeature = {
            isActive: this.newFeatureForm.value.isActive || false,
            name: this.newFeatureForm.value.name || '',
            id: '',
        };

        this.isLoading = true;
        this.featureControlsService
            .addOrUpdateFeature(newFeature)
            .then(() => {
                this.isLoading = false;
                this.close();
            })
            .catch(() => {
                this.isLoading = false;
                this.uiState.openErrorDialog({
                    title: ErrorDialogMessages.cruiseCodeAdmin.feature
                        .globalPageFeature.title,
                    description:
                        ErrorDialogMessages.cruiseCodeAdmin.feature
                            .globalPageFeature.description,
                    buttons: [
                        {
                            text: ErrorDialogMessages.cruiseCodeAdmin.feature
                                .globalPageFeature.buttons.close,
                            onClick: () => {},
                            isPrimary: true,
                        },
                    ],
                });
            });
    }
}
