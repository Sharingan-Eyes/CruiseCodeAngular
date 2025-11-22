import { Component, Input } from '@angular/core';
import { Cart, NewCart } from '@app/core';
import { CommonModule } from '@angular/common';
import { TimeFormatPipe } from '@app/shared';
import { DividerModule } from 'primeng/divider';

@Component({
    standalone: true,
    selector: 'app-cart-item',
    templateUrl: './cart-item.component.html',
    styleUrls: ['./cart-item.component.scss'],
    imports: [CommonModule, TimeFormatPipe, DividerModule],
})
export class CartItemComponent {
    @Input() cartItem: Cart | NewCart | undefined;
}
