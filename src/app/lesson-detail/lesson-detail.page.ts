import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { DataService, Lesson, Exercise } from '../services/data';

@Component({
  selector: 'app-lesson-detail',
  templateUrl: './lesson-detail.page.html',
  standalone: false,
  styleUrls: ['./lesson-detail.page.scss'],
})
export class LessonDetailPage implements OnInit {
  lesson: Lesson | undefined;
  currentIndex = 0;
  selectedAnswer = '';
  userInput = '';
  answered = false;
  isCorrect = false;
  serverExplanation = '';
  serverCorrectAnswer = '';
  correctCount = 0;
  finished = false;
  loading = true;
  submitting = false;

  // Captured at "Finish" so the screen keeps showing the same numbers even
  // after the cached user is updated by other navigation.
  awardedXp = 0;
  newAchievements: string[] = [];

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private data: DataService
  ) {}

  async ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    try {
      this.lesson = await this.data.getLessonById(id);
    } finally {
      this.loading = false;
    }
  }

  get exercise(): Exercise | undefined {
    return this.lesson?.exercises?.[this.currentIndex];
  }

  get progress(): number {
    if (!this.lesson?.exercises) return 0;
    return this.currentIndex / this.lesson.exercises.length;
  }

  selectOption(option: string) {
    if (this.answered) return;
    this.selectedAnswer = option;
  }

  async checkAnswer() {
    if (!this.exercise || this.submitting) return;
    const userAnswer =
      this.exercise.type === 'multiple_choice' ? this.selectedAnswer : this.userInput.trim();
    if (!userAnswer) return;

    this.submitting = true;
    try {
      const res = await this.data.submitAnswer(this.exercise.id, userAnswer);
      this.isCorrect = res.isCorrect;
      this.serverExplanation = res.explanation;
      this.serverCorrectAnswer = res.correctAnswer;
      this.answered = true;
      if (res.isCorrect) this.correctCount++;
    } finally {
      this.submitting = false;
    }
  }

  async next() {
    if (!this.lesson?.exercises) return;
    if (this.currentIndex < this.lesson.exercises.length - 1) {
      this.currentIndex++;
      this.resetState();
      return;
    }

    // Last exercise — finalize on the server which awards XP, streak, and
    // achievements transactionally.
    const total = this.lesson.exercises.length;
    try {
      const res = await this.data.completeLesson(this.lesson.id, this.correctCount, total);
      this.awardedXp = res.xpAwarded;
      this.newAchievements = res.newAchievements;
    } catch {
      this.awardedXp = this.lesson.xpReward;
    }
    this.finished = true;
  }

  private resetState() {
    this.selectedAnswer = '';
    this.userInput = '';
    this.answered = false;
    this.isCorrect = false;
    this.serverExplanation = '';
    this.serverCorrectAnswer = '';
  }

  goBack() {
    this.router.navigateByUrl('/tabs/lessons');
  }
}
