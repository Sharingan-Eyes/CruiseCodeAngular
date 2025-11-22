import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    standalone: true,
    pure: true,
    name: 'featureDisplayName',
})
export class FeatureDisplayNamePipe implements PipeTransform {
    transform(value: string | any): string {
        const stringArr = (
            value.charAt(0).toUpperCase() + value.slice(1)
        ).split(/(?=[A-Z])/);
        return stringArr.join('');
    }
}
