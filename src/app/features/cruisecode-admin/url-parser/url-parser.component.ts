import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';

@Component({
    standalone: true,
    selector: 'app-url-parser',
    templateUrl: './url-parser.component.html',
    styleUrls: ['./url-parser.component.scss'],
    imports: [CommonModule, FormsModule, InputTextModule, ButtonModule],
})
export class UrlParserComponent {
    base64String = '';
    interprettedString = '';
    errorString = '';

    interpretString(): void {
        this.errorString = '';
        this.interprettedString = '';
        try {
            this.interprettedString = JSON.parse(
                atob(this.base64String.trim().replace(/%3D/g, '')) // remove trailing characters
            );
        } catch (error) {
            this.errorString = JSON.stringify(error);
        }
    }
}
