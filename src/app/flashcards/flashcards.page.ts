import { Component } from '@angular/core';
import { AuthService } from '../services/auth';
import { DataService, SrsGrade, Word } from '../services/data';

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
  totalXpEarned = 0;
  loading = false;
  submitting = false;

  constructor(private auth: AuthService, private data: DataService) {}

  async ionViewWillEnter() {
    this.loading = true;
    try {
      const level = this.auth.getUser()?.level ?? undefined;
      this.words = await this.data.getFlashcardsDue(level, 20);
      // Fall back to the full deck if there's nothing due in the user's
      // CEFR level — beats showing an empty state when we have words to learn.
      if (this.words.length === 0 && level) {
        this.words = await this.data.getFlashcardsDue(undefined, 20);
      }
    } finally {
      this.loading = false;
    }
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

  async rate(grade: SrsGrade) {
    const card = this.card;
    if (!card?.id || this.submitting) return;
    this.submitting = true;
    try {
      const res = await this.data.reviewFlashcard(card.id, grade);
      this.totalXpEarned += res.xpAwarded;
      if (grade !== 'again') this.knownCount++;
    } finally {
      this.submitting = false;
    }

    if (this.currentIndex < this.words.length - 1) {
      this.currentIndex++;
      this.flipped = false;
    } else {
      this.finished = true;
    }
  }

  async restart() {
    await this.ionViewWillEnter();
  }

  private reset() {
    this.currentIndex = 0;
    this.flipped = false;
    this.finished = false;
    this.knownCount = 0;
    this.totalXpEarned = 0;
  }
}
