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
  correctCount = 0;
  finished = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private auth: AuthService,
    private data: DataService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.lesson = this.data.getLessonById(id);
    }
  }

  get exercise(): Exercise | undefined {
    return this.lesson?.exercises[this.currentIndex];
  }

  get progress(): number {
    if (!this.lesson) return 0;
    return ((this.currentIndex) / this.lesson.exercises.length);
  }

  selectOption(option: string) {
    if (this.answered) return;
    this.selectedAnswer = option;
  }

  checkAnswer() {
    if (!this.exercise) return;
    this.answered = true;

    let userAnswer = '';
    if (this.exercise.type === 'multiple_choice') {
      userAnswer = this.selectedAnswer;
    } else {
      userAnswer = this.userInput.trim();
    }

    this.isCorrect = userAnswer.toLowerCase() === this.exercise.correctAnswer.toLowerCase();
    if (this.isCorrect) {
      this.correctCount++;
    }
  }

  next() {
    if (!this.lesson) return;
    if (this.currentIndex < this.lesson.exercises.length - 1) {
      this.currentIndex++;
      this.resetState();
    } else {
      this.finished = true;
      this.data.markLessonCompleted(this.lesson.id);
      this.auth.addXP(this.lesson.xpReward);
      this.auth.completeLesson();
      this.auth.addWordsLearned(this.lesson.words.length);
    }
  }

  private resetState() {
    this.selectedAnswer = '';
    this.userInput = '';
    this.answered = false;
    this.isCorrect = false;
  }

  goBack() {
    this.router.navigateByUrl('/tabs/lessons');
  }
}
