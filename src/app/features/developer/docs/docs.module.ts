import { NgModule } from '@angular/core';
import { MarkdownModule } from 'ngx-markdown';
import { CommonModule } from '@angular/common';
import { DocsComponent } from './docs.component';
import { DocsRoutingModule } from './docs-routing.module';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { DividerModule } from 'primeng/divider';
import { UIState } from './state';
import { ApiTesterModalComponent } from './modals';
import { OrderByPipe } from '../shared';
import { FormsModule } from '@angular/forms';

@NgModule({
    imports: [
        CommonModule,
        FormsModule,
        MarkdownModule.forChild(),
        DocsRoutingModule,
        ButtonModule,
        DividerModule,
        TableModule,
        OrderByPipe,
        ApiTesterModalComponent,
    ],
    declarations: [DocsComponent],
    providers: [UIState],
})
export class DocsModule {}
