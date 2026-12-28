import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-auth-logout',
  template: ` <div class="auth-link" (click)="goAuth()">Logout</div> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class AuthLogoutComponent {
  goAuth() {
    const { pathname } = window.location;
    const redirect = `post_logout_redirect_uri=${pathname}`;
    const url = `/.auth/logout?${redirect}`;
    window.location.href = url;
  }
}
