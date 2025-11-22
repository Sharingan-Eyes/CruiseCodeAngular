import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, lastValueFrom, map, tap } from 'rxjs';
import { ApiTourInventoryService } from '../services';
import { AvailableDate, Port, Region } from '../models';

@Injectable({
    providedIn: 'root',
})
export class SearchPortState {
    tourInventoryService = inject(ApiTourInventoryService);

    // These are to reduce the amount of API calls we're making
    // we're manually storing these in memory as a local cache
    // to prevent making multiple API calls in the same session
    regions$ = new BehaviorSubject<Region[]>([]);
    ports$ = new BehaviorSubject<Record<string, Port[]>>({});
    portDates$ = new BehaviorSubject<Record<string, AvailableDate[]>>({});

    getRegions(): Promise<Region[]> {
        const regions = this.regions$.getValue();
        if (regions.length > 0) {
            return Promise.resolve(regions);
        }
        return lastValueFrom(
            this.tourInventoryService.getRegions().pipe(
                map(
                    (res) =>
                        res.data?.filter(
                            (region: Region) => region.text != null
                        ) || []
                ),
                tap((data) => {
                    this.regions$.next(data);
                })
            )
        );
    }

    getPortList(regionName: string): Promise<Port[]> {
        const ports = this.ports$.getValue();
        if (ports[regionName]?.length > 0) {
            return Promise.resolve(ports[regionName]);
        }
        return lastValueFrom(
            this.tourInventoryService.getPorts(regionName).pipe(
                map((res) => res.data || []),
                tap((data) => {
                    this.ports$.next({
                        ...ports,
                        [regionName]: data,
                    });
                })
            )
        );
    }

    getShipItineraryDates(portName: string): Promise<AvailableDate[]> {
        const portDates = this.portDates$.getValue();
        if (portDates[portName]?.length > 0) {
            return Promise.resolve(portDates[portName]);
        }
        return lastValueFrom(
            this.tourInventoryService.getAvailableDatesByPort(portName).pipe(
                map((res) => res.data || []),
                tap((data) => {
                    this.portDates$.next({
                        ...portDates,
                        [portName]: data,
                    });
                })
            )
        );
    }

    getPortId(
        regionName: string,
        portName: string
    ): Promise<number | undefined> {
        return this.getPortList(regionName).then((ports) => {
            if (ports.length > 0) {
                return (
                    ports.find((port) => port.text === portName)?.value ||
                    undefined
                );
            }
            return undefined;
        });
    }
}
