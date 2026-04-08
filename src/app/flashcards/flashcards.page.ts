import { Component } from '@angular/core';
import { AuthService } from '../services/auth';
import { DataService, Word } from '../services/data';

@Component({
  selector: 'app-flashcards',
  templateUrl: './flashcards.page.html',
  standalone: false,
  styleUrls: ['./flashcards.page.scss'],
})
export class FlashcardsPage {
  words: Word[] = [];
  currentIndex = 0;
  flipped = false;
  finished = false;
  knownCount = 0;

  constructor(private auth: AuthService, private data: DataService) {}

  ionViewWillEnter() {
    const user = this.auth.getUser();
    if (user?.level) {
      this.words = this.data.getFlashcards(user.level);
    }
    if (this.words.length === 0) {
      this.words = this.data.getAllFlashcards();
    }
    this.shuffle();
    this.reset();
  }

  get card(): Word | undefined {
    return this.words[this.currentIndex];
  }

  get progress(): number {
    return this.words.length > 0 ? this.currentIndex / this.words.length : 0;
  }

  flip() {
    this.flipped = !this.flipped;
  }

  rate(known: boolean) {
    if (known) this.knownCount++;
    if (this.currentIndex < this.words.length - 1) {
      this.currentIndex++;
      this.flipped = false;
    } else {
      this.finished = true;
      this.auth.addXP(this.knownCount * 2);
    }
  }

  restart() {
    this.shuffle();
    this.reset();
  }

  private reset() {
    this.currentIndex = 0;
    this.flipped = false;
    this.finished = false;
    this.knownCount = 0;
  }

  private shuffle() {
    for (let i = this.words.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.words[i], this.words[j]] = [this.words[j], this.words[i]];
    }
  }
}
