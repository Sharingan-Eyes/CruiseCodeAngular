import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CruiseSearchComponent } from './cruise-search/cruise-search.component';
import { PortSearchComponent } from './port-search/port-search.component';
import { CruiseSearch, PortSearch } from '@app/core';

type SearchMode = 'cruise' | 'port';

@Component({
    standalone: true,
    selector: 'app-search-tours',
    templateUrl: './search-tours.component.html',
    imports: [CommonModule, CruiseSearchComponent, PortSearchComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SearchToursComponent {
    @Input() currentCruiseSearch: CruiseSearch | null | undefined;
    @Input() currentPortSearch: PortSearch | null | undefined;

    searchMode: SearchMode = 'cruise';

    ngOnChanges(): void {
        if (this.currentPortSearch && !this.currentCruiseSearch) {
            this.searchMode = 'port';
        } else {
            this.searchMode = 'cruise';
        }
    }

    selectSearchMode(selectedSearchMode: SearchMode): void {
        this.searchMode = selectedSearchMode;
    }
}
