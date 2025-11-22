import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Cart, NewCart } from '../models';
import { ConfirmationDialogMessages, ErrorDialogMessages } from '../constants';

interface ConfirmationDialogContext {
    title: string;
    description: string;
    buttons: { text: string; isPrimary?: boolean; onClick: () => void }[];
}

interface SuccessDialogContext {
    title: string;
    description: string;
    buttons: { text: string; isPrimary?: boolean; onClick: () => void }[];
}

interface ErrorDialogContext {
    title: string;
    description: string;
    onClose?: () => void;
    buttons: { text: string; isPrimary?: boolean; onClick: () => void }[];
}

@Injectable({
    providedIn: 'root',
})
export class UIState {
    loadingIndicator$ = new BehaviorSubject<boolean>(false);
    modals$ = new BehaviorSubject<{
        writeReview: {
            isOpen: boolean;
            context?: { name: string; email: string; tourId: number };
        };
        addCartConfirmation: {
            isOpen: boolean;
            context?: { cartItem: NewCart };
        };
        removeFromCartConfirmation: {
            isOpen: boolean;
            context?: { cartItem: NewCart | Cart };
        };
        updateBookingTime: {
            isOpen: boolean;
            context?: { cartItem: NewCart | Cart };
        };
        retrieveTicket: {
            isOpen: boolean;
        };
        orderDetails: {
            isOpen: boolean;
        };
    }>({
        writeReview: {
            isOpen: false,
        },
        addCartConfirmation: {
            isOpen: false,
        },
        removeFromCartConfirmation: {
            isOpen: false,
        },
        updateBookingTime: {
            isOpen: false,
        },
        retrieveTicket: {
            isOpen: false,
        },
        orderDetails: {
            isOpen: false,
        },
    });

    dialogs$ = new BehaviorSubject<{
        confirmation: {
            isOpen: boolean;
            context?: ConfirmationDialogContext;
        };
        success: {
            isOpen: boolean;
            context?: SuccessDialogContext;
        };
        error: {
            isOpen: boolean;
            context?: ErrorDialogContext;
        };
    }>({
        confirmation: {
            isOpen: false,
        },
        success: {
            isOpen: false,
        },
        error: {
            isOpen: false,
        },
    });

    showLoadingIndicator(): void {
        this.loadingIndicator$.next(true);
    }

    hideLoadingIndicator(): void {
        this.loadingIndicator$.next(false);
    }

    openWriteReviewModal(context: {
        tourId: number;
        name: string;
        email: string;
    }): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            writeReview: {
                isOpen: true,
                context: context,
            },
        });
    }

    closeWriteReviewModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            writeReview: {
                isOpen: false,
            },
        });
    }

    openAddCartConfirmationModal(context: { cartItem: NewCart }): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addCartConfirmation: {
                isOpen: true,
                context: context,
            },
        });
    }

    closeAddCartConfirmationModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            addCartConfirmation: {
                isOpen: false,
            },
        });
    }

    openRemoveFromCartConfirmationModal(context: {
        cartItem: NewCart | Cart;
    }): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            removeFromCartConfirmation: {
                isOpen: true,
                context: context,
            },
        });
    }

    closeRemoveFromCartConfirmationModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            removeFromCartConfirmation: {
                isOpen: false,
            },
        });
    }

    openUpdateBookingTimeModal(context: { cartItem: NewCart | Cart }): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            updateBookingTime: {
                isOpen: true,
                context: context,
            },
        });
    }

    closeBookingTimeModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            updateBookingTime: {
                isOpen: false,
            },
        });
    }

    openRetrieveTicketModal(): void {
        if (this.modals$.getValue().retrieveTicket.isOpen === false) {
            this.modals$.next({
                ...this.modals$.getValue(),
                retrieveTicket: {
                    isOpen: true,
                },
            });
        }
    }

    closeRetrieveTicketModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            retrieveTicket: {
                isOpen: false,
            },
        });
    }

    openOrderDetailsModal(): void {
        if (this.modals$.getValue().orderDetails.isOpen === false) {
            this.modals$.next({
                ...this.modals$.getValue(),
                orderDetails: {
                    isOpen: true,
                },
            });
        }
    }

    closeOrderDetailsModal(): void {
        this.modals$.next({
            ...this.modals$.getValue(),
            orderDetails: {
                isOpen: false,
            },
        });
    }

    openConfirmationDialog(context: ConfirmationDialogContext): void {
        if (this.dialogs$.getValue().confirmation.isOpen === false) {
            this.dialogs$.next({
                ...this.dialogs$.getValue(),
                confirmation: {
                    isOpen: true,
                    context: context,
                },
            });
        }
    }

    closeConfirmationDialog(): void {
        this.dialogs$.next({
            ...this.dialogs$.getValue(),
            confirmation: {
                isOpen: false,
            },
        });
    }

    openUnsavedChangesConfirmationDialog(): Promise<boolean> {
        return new Promise((resolve) => {
            this.openConfirmationDialog({
                title: ConfirmationDialogMessages.general.unsavedChanges.title,
                description:
                    ConfirmationDialogMessages.general.unsavedChanges
                        .description,
                buttons: [
                    {
                        text: ConfirmationDialogMessages.general.unsavedChanges
                            .buttons.cancel,
                        isPrimary: true,
                        onClick: () => {
                            resolve(false);
                        },
                    },
                    {
                        text: ConfirmationDialogMessages.general.unsavedChanges
                            .buttons.leave,
                        onClick: () => {
                            resolve(true);
                        },
                    },
                ],
            });
        });
    }

    openSuccessDialog(context: SuccessDialogContext): void {
        if (this.dialogs$.getValue().success.isOpen === false) {
            this.dialogs$.next({
                ...this.dialogs$.getValue(),
                success: {
                    isOpen: true,
                    context: context,
                },
            });
        }
    }

    closeSuccessDialog(): void {
        this.dialogs$.next({
            ...this.dialogs$.getValue(),
            success: {
                isOpen: false,
            },
        });
    }

    openErrorDialog(context?: ErrorDialogContext): void {
        if (this.dialogs$.getValue().error.isOpen === false) {
            this.dialogs$.next({
                ...this.dialogs$.getValue(),
                error: {
                    isOpen: true,
                    context: context || {
                        title: ErrorDialogMessages.general.catchAll.title,
                        description:
                            ErrorDialogMessages.general.catchAll.description,
                        buttons: [
                            {
                                text: ErrorDialogMessages.general.catchAll
                                    .buttons.close,
                                onClick: () => {
                                    // close
                                },
                            },
                        ],
                    },
                },
            });
        }
    }

    closeErrorDialog(): void {
        this.dialogs$.next({
            ...this.dialogs$.getValue(),
            error: {
                isOpen: false,
            },
        });
    }
}
