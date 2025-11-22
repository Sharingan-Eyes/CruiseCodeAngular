import { Pipe, PipeTransform } from '@angular/core';
import { IApiInformation } from '../../config/apis/api-information.type';

@Pipe({
    standalone: true,
    pure: true,
    name: 'orderBy',
})
export class OrderByPipe implements PipeTransform {
    transform(value: Record<string, IApiInformation>): IApiInformation[] {
        return Object.values(value).sort((a, b) => {
            return a.order - b.order;
        });
    }
}
