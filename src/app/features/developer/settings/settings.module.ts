import { NgModule } from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';
import { CommonModule } from '@angular/common';
import { SettingsComponent } from './settings.component';
import { SettingsRoutingModule } from './settings-routing.module';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';

@NgModule({
    imports: [
        CommonModule,
        MarkdownModule.forChild(),
        SettingsRoutingModule,
        ButtonModule,
        DividerModule,
    ],
    declarations: [SettingsComponent],
})
export class SettingsModule {}
