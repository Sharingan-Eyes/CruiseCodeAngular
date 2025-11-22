import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import QRCodeStyling from 'qr-code-styling';
import { ApiRoutes } from '../constants';
import { environment } from 'src/environments/environment';

@Injectable({
    providedIn: 'root',
})
export class QrCodeService {
    document = inject(DOCUMENT);

    generateQrCodeUrl(reservationBookingId: string, bookingId: string): string {
        return `${ApiRoutes.tourInventory}GetQRCodeForBooking?qrCodePath=${environment.rootUrl}/r/${bookingId}&reservationBookingId=${reservationBookingId}&bookingId=${bookingId}`;
    }

    createQrCode(
        data: { reservationBookingId: string; bookingId: string },
        targetElement: HTMLElement,
        config?: { size: string }
    ): void {
        const qrCode = new QRCodeStyling({
            // upscale it
            width: 500,
            height: 500,
            type: 'svg',
            data: `${this.document.location.origin}/user/booking/${data.reservationBookingId}?bookingId=${data.bookingId}`,
            image: '/assets/images/cruisecode-logo-mini.png',
            dotsOptions: {
                color: '#053654',
                type: 'rounded', // 'classy', 'square'
            },
            backgroundOptions: {
                color: '#fff',
            },
            imageOptions: {
                crossOrigin: 'anonymous',
                margin: 8,
            },
        });
        // need to use png as svs has issues
        qrCode._getElement('png').then((qrImg) => {
            if (qrImg) {
                // shrink it
                qrImg.style.width = config?.size || '140px';
                qrImg.style.height = config?.size || '140px';
                targetElement.appendChild(qrImg);
            }
        });
    }
}
