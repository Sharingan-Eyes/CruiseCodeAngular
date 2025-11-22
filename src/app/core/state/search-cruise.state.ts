import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, lastValueFrom, map, tap } from 'rxjs';
import { ApiTourInventoryService } from '../services';
import { CruiseDate, Ship, ShipCompany } from '../models';

@Injectable({
    providedIn: 'root',
})
export class SearchCruiseState {
    tourInventoryService = inject(ApiTourInventoryService);

    // These are to reduce the amount of API calls we're making
    // we're manually storing these in memory as a local cache
    // to prevent making multiple API calls in the same session
    cruiseLines$ = new BehaviorSubject<ShipCompany[]>([]);
    cruiseShips$ = new BehaviorSubject<Record<number, Ship[]>>({});
    cruiseDates$ = new BehaviorSubject<Record<string, CruiseDate[]>>({});

    getCruiseLines(): Promise<ShipCompany[]> {
        const cruiseLines = this.cruiseLines$.getValue();
        if (cruiseLines.length > 0) {
            return Promise.resolve(cruiseLines);
        }
        return lastValueFrom(
            this.tourInventoryService.getShipCompanyList().pipe(
                map((res) => res.data || []),
                tap((data) => {
                    this.cruiseLines$.next(data);
                })
            )
        );
    }

    getShipList(shipCompanyId: number): Promise<Ship[]> {
        const cruiseShips = this.cruiseShips$.getValue();
        if (cruiseShips[shipCompanyId]?.length > 0) {
            return Promise.resolve(cruiseShips[shipCompanyId]);
        }
        return lastValueFrom(
            this.tourInventoryService.getShipListByCompany(shipCompanyId).pipe(
                map((res) => res.data || []),
                tap((data) => {
                    this.cruiseShips$.next({
                        ...cruiseShips,
                        [shipCompanyId]: data,
                    });
                })
            )
        );
    }

    getShipItineraryDates(
        shipCompanyName: string,
        shipName: string
    ): Promise<CruiseDate[]> {
        const cruiseDates = this.cruiseDates$.getValue();
        const cruiseDateKey = this.getShipItineraryDateKey(
            shipCompanyName,
            shipName
        );
        if (cruiseDates[cruiseDateKey]?.length > 0) {
            return Promise.resolve(cruiseDates[cruiseDateKey]);
        }
        return lastValueFrom(
            this.tourInventoryService
                .getShipItineraryDatesList(shipCompanyName, shipName)
                .pipe(
                    map((res) => res.data || []),
                    tap((data) => {
                        this.cruiseDates$.next({
                            ...cruiseDates,
                            [cruiseDateKey]: data,
                        });
                    })
                )
        );
    }

    getShipCompanyName(shipCompanyId: number): Promise<string | undefined> {
        return this.getCruiseLines().then((cruiseLines) => {
            if (cruiseLines.length > 0) {
                return (
                    cruiseLines.find(
                        (cruiseLine) =>
                            cruiseLine.shipCompanyId === shipCompanyId
                    )?.shipCompanyName || undefined
                );
            }
            return undefined;
        });
    }

    getShipName(
        shipCompanyId: number,
        shipId: number
    ): Promise<string | undefined> {
        return this.getShipList(shipCompanyId).then((ships) => {
            if (ships.length > 0) {
                return (
                    ships.find((ship) => ship.shipId === shipId)?.shipName ||
                    undefined
                );
            }
            return undefined;
        });
    }

    getCruiseDate(
        shipCompanyName: string,
        shipName: string,
        refId: string
    ): Promise<string | undefined> {
        return this.getShipItineraryDates(shipCompanyName, shipName).then(
            (shipDates) => {
                if (shipDates.length > 0) {
                    return (
                        shipDates.find((shipDate) => shipDate.refID === refId)
                            ?.cruiseStartsInString || undefined
                    );
                }
                return undefined;
            }
        );
    }

    private getShipItineraryDateKey(
        shipCompanyName: string,
        shipName: string
    ): string {
        return `${shipCompanyName}-${shipName}`
            .toLowerCase()
            .replace(/\s/g, '');
    }
}
