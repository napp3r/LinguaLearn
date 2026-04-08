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

  constructor(private auth: AuthService, private router: Router) {}

  ionViewWillEnter() {
    if (this.auth.isLoggedIn()) {
      this.router.navigateByUrl(this.auth.isOnboarded() ? '/tabs' : '/onboarding');
    }
  }

  login() {
    this.error = '';
    if (!this.email || !this.password) {
      this.error = 'Please fill in all fields';
      return;
    }
    if (this.auth.login(this.email, this.password)) {
      this.router.navigateByUrl(this.auth.isOnboarded() ? '/tabs' : '/onboarding');
    } else {
      this.error = 'Invalid email or password';
    }
  }
}
