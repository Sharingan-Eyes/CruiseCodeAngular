import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, Data, NavigationEnd, Router } from '@angular/router';
import { filter, map, mergeMap, tap } from 'rxjs';

const DEFAULTS = {
    title: 'CruiseCode',
    description:
        'Explore unforgettable shore excursions for cruise passengers and agents with CruiseCode! Enhance your cruise experience. Book now!',
};

@Injectable({
    providedIn: 'root',
})
export class MetaService {
    title = inject(Title);
    meta = inject(Meta);
    router = inject(Router);
    activatedRoute = inject(ActivatedRoute);

    init() {
        this.router.events
            .pipe(
                filter((event) => event instanceof NavigationEnd),
                map(() => this.activatedRoute),
                map((route) => {
                    while (route.firstChild) {
                        route = route.firstChild;
                    }
                    return route;
                }),
                filter((route) => route.outlet === 'primary'),
                mergeMap((route) => route.data),
                tap(({ title, description }: Data) => {
                    this.updateTitle(title || DEFAULTS.title);
                    this.updateDescription(description || DEFAULTS.description);
                })
            )
            .subscribe();
    }

    updateTitle(title: string) {
        if (title) {
            this.title.setTitle(title);
        }
    }

    updateDescription(description: string) {
        if (description) {
            this.meta.updateTag({ name: 'description', content: description });
        }
    }
}
