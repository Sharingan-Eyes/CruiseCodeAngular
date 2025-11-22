import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
    FormControl,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { InputTextModule } from 'primeng/inputtext';
import { DemoState } from './state';
import { TooltipModule } from 'primeng/tooltip';
import { BehaviorSubject } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-demo',
    templateUrl: './demo.component.html',
    styleUrls: ['./demo.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        InputTextModule,
        ButtonModule,
        DividerModule,
        TooltipModule,
        RouterModule,
    ],
    providers: [DemoState],
})
export class DemoComponent {
    demoState = inject(DemoState);
    configForm = new FormGroup({
        apiKey: new FormControl('', [Validators.required]),
    });
    supplier$ = this.demoState.supplier$;
    status$ = new BehaviorSubject<'idle' | 'loading' | 'success' | 'error'>(
        'idle'
    );
    errorMessage = '';

    ngOnInit(): void {
        this.demoState.init();
    }

    submit(): void {
        const apiKey = this.configForm.getRawValue().apiKey;
        if (apiKey) {
            this.status$.next('loading');
            this.errorMessage = '';
            this.demoState
                .setApiKey(apiKey)
                .then(() => {
                    this.status$.next('success');
                })
                .catch((error) => {
                    this.status$.next('error');
                    this.errorMessage =
                        error?.error?.message || 'API Key is invalid';
                });
        }
    }
}
