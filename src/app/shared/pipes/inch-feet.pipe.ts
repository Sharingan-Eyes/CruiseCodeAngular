import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    standalone: true,
    pure: true,
    name: 'inchFeet',
})
export class InchFeetPipe implements PipeTransform {
    transform(value: number): unknown {
        const feet = Math.floor(value / 12);
        const inches = (value %= 12);
        return `${feet}'${inches}"`;
    }
}
