import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { LocaleService } from '../services/i18n';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  standalone: false,
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  error = '';
  loading = false;

  constructor(
    private auth: AuthService,
    private router: Router,
    private i18n: LocaleService,
  ) {}

  async register() {
    this.error = '';
    if (!this.name || !this.email || !this.password) {
      this.error = this.i18n.t('auth.errors.fillFields');
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = this.i18n.t('auth.errors.passwordMismatch');
      return;
    }
    if (this.password.length < 6) {
      this.error = this.i18n.t('auth.errors.passwordTooShort');
      return;
    }
    this.loading = true;
    try {
      const result = await this.auth.register(this.name, this.email, this.password);
      if (result.ok) {
        this.router.navigateByUrl('/onboarding');
      } else {
        // Backend returns either 'email_taken' or 'registration_failed'; map to keys.
        const key = result.error === 'Email already registered'
          ? 'auth.errors.emailTaken'
          : 'auth.errors.registrationFailed';
        this.error = this.i18n.t(key);
      }
    } finally {
      this.loading = false;
    }
  }
}
