import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-business-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="th-admin-nav">
      <a routerLink="/business/dashboard" routerLinkActive="active"><i class="fa-solid fa-gauge"></i> Dashboard</a>
      <a routerLink="/business/products" routerLinkActive="active"><i class="fa-solid fa-shirt"></i> Products</a>
      <a routerLink="/business/orders" routerLinkActive="active"><i class="fa-solid fa-box"></i> Orders</a>
      <a routerLink="/business/news" routerLinkActive="active"><i class="fa-regular fa-newspaper"></i> News</a>
      <a routerLink="/business/coupons" routerLinkActive="active"><i class="fa-solid fa-tag"></i> Coupons</a>
      <a routerLink="/business/support" routerLinkActive="active"><i class="fa-solid fa-headset"></i> Support Chat</a>
      <a routerLink="/business/payouts" routerLinkActive="active"><i class="fa-solid fa-wallet"></i> My Payouts</a>
      <a routerLink="/business/payment-settings" routerLinkActive="active"><i class="fa-solid fa-building-columns"></i> Banking Details</a>
      <a class="th-admin-nav__logout" (click)="logout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
    </nav>
  `
})
export class BusinessNavComponent {
  constructor(
    private authService: AuthService,
    private cartService: CartService,
    private router: Router
  ) {
  }

  logout(): void {
    this.authService.logout();
    this.cartService.refresh();
    this.router.navigate(['/']);
  }
}
