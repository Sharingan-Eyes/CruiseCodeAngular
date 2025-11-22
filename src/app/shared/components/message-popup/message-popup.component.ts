import { Component, inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { MessagesModule } from 'primeng/messages';
import { MessageModule } from 'primeng/message';
import { ToastModule } from 'primeng/toast';
import { environment } from 'src/environments/environment';

@Component({
    standalone: true,
    selector: 'app-message-popup',
    templateUrl: './message-popup.component.html',
    styleUrls: ['./message-popup.component.scss'],
    imports: [ToastModule, MessageModule, MessagesModule],
})
export class MessagePopupComponent {
    messageService = inject(MessageService);

    showErrorMessage(error: string) {
        // disabling all error message toasts
        // Verbose Error
        // if (environment.production) {
        //     // User Friendly Error
        //     this.messageService.add({
        //         severity: 'error',
        //         summary: 'Error',
        //         detail: 'An error occurred, please try refreshing the page',
        //     });
        // } else {
        //     // Dev Friendly Error
        //     this.messageService.add({
        //         severity: 'error',
        //         summary: 'Error',
        //         detail: error,
        //         sticky: false,
        //     });
        // }
    }
}
