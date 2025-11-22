import { Component, inject } from '@angular/core';
import { DeveloperState } from '../state';
import { ApiInformation } from '../config/api-information.config';
import { filter, map } from 'rxjs';

@Component({
    selector: 'app-welcome',
    templateUrl: './welcome.component.html',
    styleUrls: ['./welcome.component.scss'],
})
export class WelcomeComponent {
    developerState = inject(DeveloperState);
    markdownUrls$ = this.developerState.selectedApiVersion$.pipe(
        filter((apiVersion) => !!apiVersion && apiVersion in ApiInformation),
        map((apiVersion) => {
            return {
                intro: `/assets/content/${apiVersion}/welcome/intro.md`,
            };
        })
    );
}
