import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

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

  constructor(private auth: AuthService, private router: Router) {}

  async register() {
    this.error = '';
    if (!this.name || !this.email || !this.password) {
      this.error = 'Please fill in all fields';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = 'Passwords do not match';
      return;
    }
    if (this.password.length < 6) {
      this.error = 'Password must be at least 6 characters';
      return;
    }
    this.loading = true;
    try {
      const result = await this.auth.register(this.name, this.email, this.password);
      if (result.ok) {
        this.router.navigateByUrl('/onboarding');
      } else {
        this.error = result.error ?? 'Registration failed';
      }
    } finally {
      this.loading = false;
    }
  }
}
