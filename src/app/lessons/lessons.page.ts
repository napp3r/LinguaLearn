import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../services/auth';
import { DataService, Lesson } from '../services/data';
import { LocaleService } from '../services/i18n';

@Component({
  selector: 'app-lessons',
  templateUrl: './lessons.page.html',
  standalone: false,
  styleUrls: ['./lessons.page.scss'],
})
export class LessonsPage {
  user: User | null = null;
  lessons: Lesson[] = [];
  levels = ['A1', 'A2', 'B1', 'B2'];
  loading = false;
  error = '';
  // Picked once per page entry so it stays stable while scrolling/tab-switching
  // within the same view, but rotates every time the user navigates here.
  quoteKey = this.i18n.randomQuoteKey();

  constructor(
    private auth: AuthService,
    private data: DataService,
    private router: Router,
    private i18n: LocaleService,
  ) {}

  async ionViewWillEnter() {
    this.quoteKey = this.i18n.randomQuoteKey();
    this.user = this.auth.getUser();
    this.loading = true;
    this.error = '';
    try {
      // Refresh both in parallel — the user payload changes after lesson
      // completions and streak rollovers, and we want the dashboard fresh.
      const [_, lessons] = await Promise.all([
        this.auth.refresh().then(u => (this.user = u)),
        this.data.getLessons(),
      ]);
      this.lessons = lessons;
    } catch {
      this.error = 'Could not load lessons. Is the backend running?';
    } finally {
      this.loading = false;
    }
  }

  getLessonsByLevel(level: string): Lesson[] {
    return this.lessons.filter(l => l.level === level);
  }

  isCompleted(lesson: Lesson): boolean {
    return !!lesson.completed;
  }

  openLesson(id: string) {
    this.router.navigate(['/lesson-detail', id]);
  }

  get dailyProgress(): number {
    if (!this.user) return 0;
    return Math.min((this.user.dailyProgress / this.user.dailyGoal) * 100, 100);
  }
}
