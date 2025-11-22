import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    standalone: true,
    pure: true,
    name: 'apiPath',
})
export class ApiPathPipe implements PipeTransform {
    transform(value: string): string {
        if (value && value.indexOf('/') >= 0) {
            return value.split('/')[1];
        }
        return value;
    }
}
