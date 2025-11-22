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
import {
    BehaviorSubject,
    Subject,
    distinctUntilChanged,
    filter,
    lastValueFrom,
    map,
    takeUntil,
} from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { ApiTesterModalContext, UIState } from '../../state';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TooltipModule } from 'primeng/tooltip';
import { DividerModule } from 'primeng/divider';

@Component({
    standalone: true,
    selector: 'app-api-tester-modal',
    templateUrl: './api-tester-modal.component.html',
    styleUrls: ['./api-tester-modal.component.scss'],
    imports: [
        CommonModule,
        ReactiveFormsModule,
        DialogModule,
        InputTextModule,
        InputTextareaModule,
        ButtonModule,
        DividerModule,
        ProgressSpinnerModule,
        TooltipModule,
    ],
})
export class ApiTesterModalComponent {
    uiState = inject(UIState);
    apiTesterModal$ = this.uiState.modals$.pipe(
        map((modals) => modals.apiTester),
        distinctUntilChanged()
    );
    http = inject(HttpClient);

    isOpen$ = this.apiTesterModal$.pipe(map((modal) => modal.isOpen));
    context$ = this.apiTesterModal$.pipe(map((modal) => modal.context));

    apiForm = new FormGroup({
        apiKey: new FormControl('', [Validators.required]),
        request: new FormControl(),
    });
    destroyed$ = new Subject<void>();
    isLoading$ = new BehaviorSubject<boolean>(false);
    context: ApiTesterModalContext | undefined = undefined;
    apiResponse:
        | { statusCode: number | null; body: Record<string, any> | null }
        | undefined = undefined;
    apiError:
        | { statusCode: string | null; body: Record<string, any> | null }
        | undefined = undefined;

    ngAfterViewInit(): void {
        this.apiForm.reset();
        this.apiResponse = undefined;
        this.apiError = undefined;
        this.context$
            .pipe(
                filter((res) => !!res),
                takeUntil(this.destroyed$)
            )
            .subscribe((res) => {
                this.apiResponse = undefined;
                this.apiError = undefined;
                this.apiForm.reset();
                this.context = res;
                this.apiForm.patchValue({
                    request: res?.request
                        ? JSON.stringify(res.request, null, 2)
                        : '',
                });
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    submit(): void {
        this.apiError = undefined;
        this.apiResponse = undefined;

        if (this.apiForm.invalid) {
            Object.values(this.apiForm.controls).forEach((control) => {
                control.markAsDirty();
                control.markAsTouched();
            });
        }
        if (!this.context) {
            return;
        }
        const apiKey = this.apiForm.getRawValue().apiKey;
        let request = {};
        if (this.apiForm.getRawValue().request) {
            try {
                request = JSON.parse(this.apiForm.getRawValue().request);
            } catch (err) {
                this.apiForm.controls.request.setErrors({
                    parseError: true,
                });
                return;
            }
        }
        if (!apiKey) {
            return;
        }
        switch (this.context.httpMethod) {
            case 'GET': {
                this.httpGet(
                    `${environment.cruiseCodeConnectApiBaseUrl}${this.context.url}`,
                    apiKey,
                    request
                );
                break;
            }
            case 'POST': {
                this.httpPost(
                    `${environment.cruiseCodeConnectApiBaseUrl}${this.context.url}`,
                    apiKey,
                    request
                );
                break;
            }
            default:
                break;
        }
    }

    private httpGet(
        url: string,
        apiKey: string,
        request: Record<string, any> = {}
    ): void {
        this.isLoading$.next(true);
        lastValueFrom(
            this.http.get(url, {
                headers: {
                    'Connect-ApiKey': apiKey,
                },
                observe: 'response',
                params: request,
            })
        )
            .then((res) => {
                this.apiResponse = {
                    statusCode: res.status,
                    body: res.body,
                };
            })
            .catch((err) => {
                this.apiError = {
                    statusCode: err.status,
                    body: err.error,
                };
            })
            .finally(() => {
                this.isLoading$.next(false);
            });
    }

    private httpPost(
        url: string,
        apiKey: string,
        request: Record<string, any> = {}
    ): void {
        this.isLoading$.next(true);
        // TODO: we want to ideally set it up this way, but the API doesn't support it yet
        // lastValueFrom(
        //     this.http.post(url, request, {
        //         headers: {
        //             'Connect-ApiKey': apiKey,
        //         },
        //         observe: 'response',
        //     })
        // )
        lastValueFrom(
            this.http.post(url, undefined, {
                headers: {
                    'Connect-ApiKey': apiKey,
                },
                observe: 'response',
                params: request,
            })
        )
            .then((res: any) => {
                this.apiResponse = {
                    statusCode: res.status,
                    body: res.body,
                };
            })
            .catch((err) => {
                this.apiError = {
                    statusCode: err.status,
                    body: err.error,
                };
            })
            .finally(() => {
                this.isLoading$.next(false);
            });
    }

    close(): void {
        this.uiState.closeApiTesterModal();
    }
}
