import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../services/auth';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  standalone: false,
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage {
  user: User | null = null;

  achievementLabels: Record<string, { icon: string; title: string }> = {
    week_streak: { icon: 'flame', title: '7-Day Streak' },
    vocab_50: { icon: 'book', title: '50 Words Learned' },
    vocab_100: { icon: 'library', title: '100 Words Learned' },
    lessons_5: { icon: 'school', title: '5 Lessons Completed' },
    lessons_10: { icon: 'trophy', title: '10 Lessons Completed' },
    xp_500: { icon: 'star', title: '500 XP Earned' },
  };

  constructor(private auth: AuthService, private router: Router) {}

  ionViewWillEnter() {
    this.user = this.auth.getUser();
  }

  get achievementKeys(): string[] {
    return Object.keys(this.achievementLabels);
  }

  hasAchievement(key: string): boolean {
    return this.user?.achievements.includes(key) ?? false;
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
