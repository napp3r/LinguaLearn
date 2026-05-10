import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AuthService, User } from '../services/auth';
import { LocaleService } from '../services/i18n';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  standalone: false,
  styleUrls: ['./profile.page.scss'],
})
export class ProfilePage {
  user: User | null = null;

  // Icons only — labels come from translations via the 'achievement.<code>' key.
  achievementIcons: Record<string, string> = {
    week_streak: 'flame',
    vocab_50: 'book',
    vocab_100: 'library',
    lessons_5: 'school',
    lessons_10: 'trophy',
    xp_500: 'star',
  };

  constructor(
    private auth: AuthService,
    private router: Router,
    private alertCtrl: AlertController,
    private i18n: LocaleService,
  ) {}

  async ionViewWillEnter() {
    this.user = this.auth.getUser();
    try {
      this.user = await this.auth.refresh();
    } catch {
      // Stale cached user is fine; the dashboard will retry on next view.
    }
  }

  get achievementKeys(): string[] {
    return Object.keys(this.achievementIcons);
  }

  hasAchievement(key: string): boolean {
    return this.user?.achievements.includes(key) ?? false;
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  async deleteAccount() {
    const alert = await this.alertCtrl.create({
      header: this.i18n.t('profile.delete.confirmTitle'),
      message: this.i18n.t('profile.delete.confirmMessage'),
      buttons: [
        { text: this.i18n.t('common.cancel'), role: 'cancel' },
        {
          text: this.i18n.t('common.delete'),
          role: 'destructive',
          handler: async () => {
            try {
              await this.auth.deleteAccount();
              this.router.navigateByUrl('/login');
            } catch {
              const err = await this.alertCtrl.create({
                header: this.i18n.t('profile.delete.errorTitle'),
                message: this.i18n.t('profile.delete.error'),
                buttons: ['OK'],
              });
              await err.present();
            }
          },
        },
      ],
    });
    await alert.present();
  }
}
