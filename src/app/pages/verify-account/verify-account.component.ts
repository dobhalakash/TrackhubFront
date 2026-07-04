import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-verify-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './verify-account.component.html',
  styleUrl: './verify-account.component.css'
})
export class VerifyAccountComponent implements OnInit {

  emailCode = '';
  mobileCode = '';

  readonly emailVerified = signal(false);
  readonly mobileVerified = signal(false);
  readonly hasMobile = signal(false);

  readonly verifyingEmail = signal(false);
  readonly verifyingMobile = signal(false);
  readonly resendingEmail = signal(false);
  readonly resendingMobile = signal(false);

  readonly emailError = signal('');
  readonly mobileError = signal('');
  readonly resendMessage = signal('');

  constructor(
    public authService: AuthService,
    private router: Router,
    private route: ActivatedRoute
  ) {
  }

  ngOnInit(): void {
    const user = this.authService.currentUser();
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }
    this.emailVerified.set(user.emailVerified);
    this.mobileVerified.set(user.mobileVerified);
    this.hasMobile.set(!!user.mobileNumber);
  }

  get email(): string {
    return this.authService.currentUser()?.email || '';
  }

  submitEmailCode(): void {
    if (!this.emailCode.trim()) {
      return;
    }
    this.verifyingEmail.set(true);
    this.emailError.set('');

    this.authService.verifyEmail(this.email, this.emailCode.trim()).subscribe({
      next: () => {
        this.verifyingEmail.set(false);
        this.emailVerified.set(true);
      },
      error: err => {
        this.verifyingEmail.set(false);
        this.emailError.set(err?.error?.message || 'Invalid or expired code.');
      }
    });
  }

  submitMobileCode(): void {
    if (!this.mobileCode.trim()) {
      return;
    }
    this.verifyingMobile.set(true);
    this.mobileError.set('');

    this.authService.verifyMobile(this.email, this.mobileCode.trim()).subscribe({
      next: () => {
        this.verifyingMobile.set(false);
        this.mobileVerified.set(true);
      },
      error: err => {
        this.verifyingMobile.set(false);
        this.mobileError.set(err?.error?.message || 'Invalid or expired code.');
      }
    });
  }

  resend(channel: 'EMAIL' | 'MOBILE'): void {
    this.resendMessage.set('');
    const flag = channel === 'EMAIL' ? this.resendingEmail : this.resendingMobile;
    flag.set(true);

    this.authService.resendOtp(this.email, channel).subscribe({
      next: () => {
        flag.set(false);
        this.resendMessage.set(`A new code was sent to your ${channel === 'EMAIL' ? 'email' : 'mobile number'}.`);
      },
      error: err => {
        flag.set(false);
        this.resendMessage.set(err?.error?.message || 'Could not resend code. Please try again shortly.');
      }
    });
  }

  continue(): void {
    const returnUrl = this.route.snapshot.queryParams['returnUrl'];
    if (returnUrl) {
      this.router.navigateByUrl(returnUrl);
    } else {
      this.router.navigate(['/']);
    }
  }
}
