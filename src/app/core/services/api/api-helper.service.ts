import { HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { throwError } from 'rxjs';

@Injectable({
    providedIn: 'root',
})
export class ApiHelperService {
    handleError(error: HttpErrorResponse) {
        if (error.status === 0) {
            // A client-side or network error occurred
            console.error('An error occurred:', error.error);
        } else {
            console.error(
                `Backend returned code ${error.status}, body was: `,
                error.error
            );
        }
        return throwError(() => new Error(error.message));
    }
}
