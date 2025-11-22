import { NgModule } from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';
import { GettingStartedComponent } from './getting-started.component';
import { CommonModule } from '@angular/common';
import { GettingStartedRoutingModule } from './getting-started-routing.module';
import { ButtonModule } from 'primeng/button';

@NgModule({
    imports: [
        CommonModule,
        MarkdownModule.forChild(),
        GettingStartedRoutingModule,
        ButtonModule,
    ],
    declarations: [GettingStartedComponent],
})
export class GettingStartedModule {}
