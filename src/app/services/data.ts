import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ApiService } from './api';
import { AuthService, User } from './auth';

export interface Word {
  id?: string;
  english: string;
  russian: string;
  example: string;
}

export interface Exercise {
  id: string;
  type: 'multiple_choice' | 'fill_blank' | 'translate';
  question: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  titleRu: string;
  level: string;
  topic: string;
  description: string;
  xpReward: number;
  completed?: boolean;
  words?: Word[];
  exercises?: Exercise[];
}

export type SrsGrade = 'again' | 'hard' | 'good' | 'easy';

interface LessonsResponse { lessons: Lesson[] }
interface LessonResponse  { lesson: Lesson }
interface DueResponse     { words: Word[] }
interface AnswerResponse  { isCorrect: boolean; correctAnswer: string; explanation: string }
interface CompleteResponse {
  xpAwarded: number;
  newAchievements: string[];
  user: User;
}
interface ReviewResponse {
  nextDueDate: string;
  xpAwarded: number;
  newAchievements: string[];
  user: User;
}

@Injectable({ providedIn: 'root' })
export class DataService {
  constructor(private api: ApiService, private auth: AuthService) {}

  async getLessons(): Promise<Lesson[]> {
    const res = await firstValueFrom(this.api.get<LessonsResponse>('/lessons'));
    return res.lessons;
  }

  async getLessonById(id: string): Promise<Lesson> {
    const res = await firstValueFrom(this.api.get<LessonResponse>(`/lessons/${id}`));
    return res.lesson;
  }

  async getFlashcardsDue(level?: string, limit = 20): Promise<Word[]> {
    const qs = new URLSearchParams();
    if (level) qs.set('level', level);
    qs.set('limit', String(limit));
    const res = await firstValueFrom(this.api.get<DueResponse>(`/flashcards/due?${qs.toString()}`));
    return res.words;
  }

  async submitAnswer(exerciseId: string, answer: string): Promise<AnswerResponse> {
    return firstValueFrom(
      this.api.post<AnswerResponse>('/progress/answer', { exerciseId, answer })
    );
  }

  async completeLesson(lessonId: string, correctCount: number, totalCount: number): Promise<CompleteResponse> {
    const res = await firstValueFrom(
      this.api.post<CompleteResponse>('/progress/complete', { lessonId, correctCount, totalCount })
    );
    this.auth.setUser(res.user);
    return res;
  }

  async reviewFlashcard(wordId: string, grade: SrsGrade): Promise<ReviewResponse> {
    const res = await firstValueFrom(
      this.api.post<ReviewResponse>(`/flashcards/${wordId}/review`, { grade })
    );
    this.auth.setUser(res.user);
    return res;
  }
}
