import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-admin-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <nav class="th-admin-nav">
      <a routerLink="/admin/dashboard" routerLinkActive="active"><i class="fa-solid fa-gauge"></i> Dashboard</a>
      <a routerLink="/admin/businesses" routerLinkActive="active"><i class="fa-solid fa-store"></i> Businesses</a>
      <a routerLink="/admin/users" routerLinkActive="active"><i class="fa-solid fa-users"></i> Users</a>
      <a routerLink="/admin/categories" routerLinkActive="active"><i class="fa-solid fa-tags"></i> Categories</a>
      <a routerLink="/admin/news" routerLinkActive="active"><i class="fa-regular fa-newspaper"></i> News</a>
      <a routerLink="/admin/coupons" routerLinkActive="active"><i class="fa-solid fa-percent"></i> Coupons</a>
      <a routerLink="/admin/support" routerLinkActive="active"><i class="fa-solid fa-truck-fast"></i> Order Support</a>
      <a routerLink="/admin/messages" routerLinkActive="active"><i class="fa-solid fa-headset"></i> Business Messages</a>
      <a routerLink="/admin/payouts" routerLinkActive="active"><i class="fa-solid fa-wallet"></i> Payout Management</a>
      <a routerLink="/admin/payments" routerLinkActive="active"><i class="fa-solid fa-receipt"></i> Payment Tracking</a>
      <a class="th-admin-nav__logout" (click)="logout()"><i class="fa-solid fa-right-from-bracket"></i> Logout</a>
    </nav>
  `
})
export class AdminNavComponent {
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
