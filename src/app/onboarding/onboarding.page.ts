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
  // Names/descriptions are rendered via translation keys in the template
  // (onboarding.level.{code}.name / .description); we only need the codes here.
  levels = [
    { code: 'A1' },
    { code: 'A2' },
    { code: 'B1' },
    { code: 'B2' },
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
