import { Directive, ViewContainerRef } from '@angular/core';

@Directive({
    standalone: true,
    selector: '[appMessagePopupHost]',
})
export class MessagePopupDirective {
    constructor(public viewContainerRef: ViewContainerRef) {}
}
