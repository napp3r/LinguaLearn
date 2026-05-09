import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  standalone: false,
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  ionViewWillEnter() {
    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl(this.auth.isOnboarded() ? '/tabs' : '/onboarding');
    }
  }

  async login() {
    this.error = '';
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields';
      return;
    }
    this.loading = true;
    try {
      const ok = await this.auth.login(this.email, this.password);
      if (ok) {
        this.router.navigateByUrl(this.auth.isOnboarded() ? '/tabs' : '/onboarding');
      } else {
        this.error = 'Invalid email or password';
      }
    } finally {
      this.loading = false;
    }
  }
}
