import { NgModule } from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';
import { CommonModule } from '@angular/common';
import { WelcomeComponent } from './welcome.component';
import { WelcomeRoutingModule } from './welcome-routing.module';
import { ButtonModule } from 'primeng/button';

@NgModule({
    imports: [
        CommonModule,
        MarkdownModule.forChild(),
        WelcomeRoutingModule,
        ButtonModule,
    ],
    declarations: [WelcomeComponent],
})
export class WelcomeModule {}
