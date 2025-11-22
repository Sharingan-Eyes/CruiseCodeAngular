import {
    ChangeDetectorRef,
    Component,
    ElementRef,
    EventEmitter,
    Input,
    Output,
    ViewChild,
    ViewEncapsulation,
    inject,
} from '@angular/core';
import { Itinerary } from '@app/core';
import { CommonModule } from '@angular/common';
import { Listbox, ListboxModule } from 'primeng/listbox';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SidebarModule } from 'primeng/sidebar';
import { TagModule } from 'primeng/tag';
import { SearchService } from '../../search.service';
import { Subject, takeUntil } from 'rxjs';

@Component({
    standalone: true,
    selector: 'app-cruise-itinerary-list',
    templateUrl: './cruise-itinerary-list.component.html',
    styleUrls: ['./cruise-itinerary-list.component.scss'],
    imports: [
        CommonModule,
        FormsModule,
        ButtonModule,
        TagModule,
        ListboxModule,
        SidebarModule,
    ],
    encapsulation: ViewEncapsulation.None,
})
export class CruiseItineraryComponent {
    @Input() itineraries: Itinerary[] = [];
    @Input() shipName: string | null = '';
    @Output() selectItinerary = new EventEmitter<Itinerary>();

    @ViewChild('listBox') listBox: Listbox | undefined;

    searchService = inject(SearchService);
    renderListbox = true;

    destroyed$ = new Subject<void>();

    ngOnInit(): void {
        this.searchService.selectedItinerary$
            .pipe(takeUntil(this.destroyed$))
            .subscribe((res) => {
                if (!res) {
                    // workaround because listbox doesn't expose any method to clear current selection
                    // this causes the listbox to flicker, we'll need to figure out a better solution
                    this.renderListbox = false;
                    setTimeout(() => {
                        this.renderListbox = true;
                    });
                }
            });
    }

    ngOnDestroy(): void {
        this.destroyed$.next();
        this.destroyed$.complete();
    }

    onSelectItinerary(itinerary: { value: Itinerary }) {
        this.selectItinerary.emit(itinerary.value);
    }
}
