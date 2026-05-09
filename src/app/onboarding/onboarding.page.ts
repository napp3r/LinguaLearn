import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.page.html',
  standalone: false,
  styleUrls: ['./onboarding.page.scss'],
})
export class OnboardingPage {
  selectedLevel = '';
  saving = false;
  levels = [
    { code: 'A1', name: 'Beginner', description: 'I know very few English words' },
    { code: 'A2', name: 'Elementary', description: 'I can make simple sentences' },
    { code: 'B1', name: 'Intermediate', description: 'I can have basic conversations' },
    { code: 'B2', name: 'Upper-Intermediate', description: 'I can discuss most topics' },
  ];

  constructor(private auth: AuthService, private router: Router) {}

  selectLevel(code: string) {
    this.selectedLevel = code;
  }

  async continue() {
    if (!this.selectedLevel || this.saving) return;
    this.saving = true;
    try {
      await this.auth.setLevel(this.selectedLevel);
      this.router.navigateByUrl('/tabs');
    } finally {
      this.saving = false;
    }
  }
}
