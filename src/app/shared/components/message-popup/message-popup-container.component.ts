import { Component, ComponentRef, ViewChild, inject } from '@angular/core';
import { MessagePopupComponent } from './message-popup.component';
import { MessagePopupDirective } from './message-popup.directive';
import { ErrorHandlerService } from '@app/core';
import { Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
    standalone: true,
    selector: 'app-message-popup-container',
    template: ` <ng-template appMessagePopupHost></ng-template> `,
    imports: [CommonModule, MessagePopupComponent, MessagePopupDirective],
})
export class MessagePopupContainerComponent {
    @ViewChild(MessagePopupDirective, { static: true })
    messagePopupHost: MessagePopupDirective | undefined;
    componentRef: ComponentRef<MessagePopupComponent> | undefined;

    errorHandler = inject(ErrorHandlerService);
    destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.loadComponent();
        this.errorHandler.event$
            .pipe(takeUntil(this.destroyed$))
            .subscribe((data) => {
                this.showErrorMessage(data.message);
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    loadComponent(): void {
        if (this.messagePopupHost) {
            const viewContainerRef = this.messagePopupHost.viewContainerRef;
            viewContainerRef?.clear();
            const newComponentRef =
                viewContainerRef?.createComponent<MessagePopupComponent>(
                    MessagePopupComponent
                );
            this.componentRef = newComponentRef;
        }
    }

    showErrorMessage(errorMessage: string): void {
        this.componentRef?.instance.showErrorMessage(errorMessage);
    }
}
