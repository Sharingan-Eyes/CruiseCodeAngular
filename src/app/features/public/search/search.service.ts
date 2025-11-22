import { Injectable, inject } from '@angular/core';
import {
    Itinerary,
    StorageService,
    TourInventory,
    ApiTourInventoryService,
    UIState,
} from '@app/core';
import { BehaviorSubject, lastValueFrom, map } from 'rxjs';
import { CruiseSearchParams, PortSearchParams } from './search.component';

@Injectable()
export class SearchService {
    tourInventoryService = inject(ApiTourInventoryService);
    uiState = inject(UIState);
    storageService = inject(StorageService);

    tours$ = new BehaviorSubject<TourInventory[]>([]);
    selectedItinerary$ = new BehaviorSubject<Itinerary | undefined>(undefined);

    selectItinerary(
        shipCompanyId: number,
        shipId: number,
        itinerary: Itinerary
    ): void {
        this.selectedItinerary$.next(itinerary);
    }

    resetSelectedItinerary(): void {
        this.selectedItinerary$.next(undefined);
    }

    getToursByCruise(
        shipCompanyId: number,
        shipId: number,
        refId: string
    ): void {
        this.uiState.showLoadingIndicator();
        this.tours$.next([]);
        this.resetSelectedItinerary();
        lastValueFrom(
            this.tourInventoryService
                .getTourInventoryListByCruise(shipCompanyId, shipId, refId, '')
                .pipe(map((res) => res.data || []))
        ).then((res) => {
            this.tours$.next(res);
            this.uiState.hideLoadingIndicator();
        });
    }

    getToursByPort(portId: number, date: string): void {
        this.uiState.showLoadingIndicator();
        this.tours$.next([]);
        this.resetSelectedItinerary();
        lastValueFrom(
            this.tourInventoryService
                .getTourInventoryListByPort(portId, date)
                .pipe(map((res) => res.data || []))
        ).then((res) => {
            this.tours$.next(res);
            this.uiState.hideLoadingIndicator();
        });
    }

    saveLastSearchParams(params: CruiseSearchParams | PortSearchParams): void {
        this.storageService.setItem('lastSearchParams', JSON.stringify(params));
    }
}
