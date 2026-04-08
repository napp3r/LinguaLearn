import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService, User } from '../services/auth';
import { DataService, Lesson } from '../services/data';

@Component({
  selector: 'app-lessons',
  templateUrl: './lessons.page.html',
  standalone: false,
  styleUrls: ['./lessons.page.scss'],
})
export class LessonsPage {
  user: User | null = null;
  lessons: Lesson[] = [];
  completedIds: string[] = [];
  levels = ['A1', 'A2', 'B1', 'B2'];

  constructor(
    private auth: AuthService,
    private data: DataService,
    private router: Router
  ) {}

  ionViewWillEnter() {
    this.user = this.auth.getUser();
    this.lessons = this.data.getLessons();
    this.completedIds = this.data.getCompletedLessons();
  }

  getLessonsByLevel(level: string): Lesson[] {
    return this.lessons.filter(l => l.level === level);
  }

  isCompleted(id: string): boolean {
    return this.completedIds.includes(id);
  }

  openLesson(id: string) {
    this.router.navigate(['/lesson-detail', id]);
  }

  get dailyProgress(): number {
    if (!this.user) return 0;
    return Math.min((this.user.dailyProgress / this.user.dailyGoal) * 100, 100);
  }
}
