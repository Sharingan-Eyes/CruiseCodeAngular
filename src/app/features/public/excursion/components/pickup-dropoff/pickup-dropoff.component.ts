import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TourInventoryDetails } from '@app/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
    standalone: true,
    selector: 'app-pickup-dropoff',
    templateUrl: './pickup-dropoff.component.html',
    styleUrls: ['../../excursion.scss', './pickup-dropoff.component.scss'],
    imports: [CommonModule],
})
export class PickupDropoffComponent {
    @Input() set details(value: TourInventoryDetails | undefined) {
        this.tourDetails = value;
        if (value && value.latitude && value.longitude) {
            this.mapSrc = this.formatMapSrc(value.latitude, value.longitude);
        }
    }

    sanitizer = inject(DomSanitizer);
    tourDetails: TourInventoryDetails | undefined = undefined;
    mapSrc: SafeResourceUrl | undefined = undefined;

    private formatMapSrc(latitude: string, longitude: string): SafeResourceUrl {
        const mapSrc = `https://maps.google.com/maps?width=100%25&amp;height=600&amp;hl=en&amp;q=${latitude},%20${longitude}+(Test)&amp;t=&amp;z=17&amp;ie=UTF8&amp;iwloc=B&amp;output=embed`;
        const mapEmbed = `
      <div style="width: 100%">
        <iframe
          width="100%"
          height="300px"
          frameborder="0"
          scrolling="no"
          marginheight="0"
          marginwidth="0"
          src=${mapSrc}>
        </iframe>
      </div>`;
        return this.sanitizer.bypassSecurityTrustHtml(mapEmbed);
    }
}
