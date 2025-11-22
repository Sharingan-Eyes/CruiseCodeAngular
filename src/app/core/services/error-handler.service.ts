import { Injectable } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ErrorHandlerService {
    private subject = new Subject<any>();
    public event$: Observable<any> = this.subject.asObservable();

    public handleError(_error: HttpErrorResponse) {
        // Emit event for popup
        this.subject.next(_error);
    }
}
