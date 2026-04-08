import { Injectable } from '@angular/core';

export interface User {
  id: string;
  email: string;
  name: string;
  level: string;
  xp: number;
  streak: number;
  dailyGoal: number;
  dailyProgress: number;
  wordsLearned: number;
  lessonsCompleted: number;
  achievements: string[];
  joinDate: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser: User | null = null;

  constructor() {
    const saved = localStorage.getItem('ll_user');
    if (saved) {
      this.currentUser = JSON.parse(saved);
    }
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  isOnboarded(): boolean {
    return this.currentUser?.level !== undefined && this.currentUser.level !== '';
  }

  getUser(): User | null {
    return this.currentUser;
  }

  login(email: string, _password: string): boolean {
    const saved = localStorage.getItem('ll_users');
    const users: any[] = saved ? JSON.parse(saved) : [];
    const found = users.find((u: any) => u.email === email);
    if (found) {
      this.currentUser = found;
      localStorage.setItem('ll_user', JSON.stringify(found));
      return true;
    }
    return false;
  }

  register(name: string, email: string, _password: string): boolean {
    const saved = localStorage.getItem('ll_users');
    const users: any[] = saved ? JSON.parse(saved) : [];
    if (users.find((u: any) => u.email === email)) {
      return false;
    }
    const user: User = {
      id: Date.now().toString(),
      email,
      name,
      level: '',
      xp: 0,
      streak: 0,
      dailyGoal: 50,
      dailyProgress: 0,
      wordsLearned: 0,
      lessonsCompleted: 0,
      achievements: [],
      joinDate: new Date().toISOString().split('T')[0],
    };
    users.push(user);
    localStorage.setItem('ll_users', JSON.stringify(users));
    this.currentUser = user;
    localStorage.setItem('ll_user', JSON.stringify(user));
    return true;
  }

  setLevel(level: string) {
    if (this.currentUser) {
      this.currentUser.level = level;
      this.saveUser();
    }
  }

  addXP(amount: number) {
    if (this.currentUser) {
      this.currentUser.xp += amount;
      this.currentUser.dailyProgress += amount;
      this.checkAchievements();
      this.saveUser();
    }
  }

  completeLesson() {
    if (this.currentUser) {
      this.currentUser.lessonsCompleted++;
      this.saveUser();
    }
  }

  addWordsLearned(count: number) {
    if (this.currentUser) {
      this.currentUser.wordsLearned += count;
      this.checkAchievements();
      this.saveUser();
    }
  }

  incrementStreak() {
    if (this.currentUser) {
      this.currentUser.streak++;
      this.checkAchievements();
      this.saveUser();
    }
  }

  logout() {
    this.currentUser = null;
    localStorage.removeItem('ll_user');
  }

  private checkAchievements() {
    if (!this.currentUser) return;
    const a = this.currentUser.achievements;
    if (this.currentUser.streak >= 7 && !a.includes('week_streak')) a.push('week_streak');
    if (this.currentUser.wordsLearned >= 50 && !a.includes('vocab_50')) a.push('vocab_50');
    if (this.currentUser.wordsLearned >= 100 && !a.includes('vocab_100')) a.push('vocab_100');
    if (this.currentUser.lessonsCompleted >= 5 && !a.includes('lessons_5')) a.push('lessons_5');
    if (this.currentUser.lessonsCompleted >= 10 && !a.includes('lessons_10')) a.push('lessons_10');
    if (this.currentUser.xp >= 500 && !a.includes('xp_500')) a.push('xp_500');
  }

  private saveUser() {
    localStorage.setItem('ll_user', JSON.stringify(this.currentUser));
    const saved = localStorage.getItem('ll_users');
    const users: any[] = saved ? JSON.parse(saved) : [];
    const idx = users.findIndex((u: any) => u.id === this.currentUser!.id);
    if (idx >= 0) users[idx] = this.currentUser;
    localStorage.setItem('ll_users', JSON.stringify(users));
  }
}
