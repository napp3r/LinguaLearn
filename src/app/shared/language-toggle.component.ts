import { Component, Input } from '@angular/core';
import { Locale, LocaleService } from '../services/i18n';

@Component({
  selector: 'app-language-toggle',
  standalone: false,
  template: `
    <div class="lang-toggle" [class.compact]="compact">
      <button
        type="button"
        class="lang-btn"
        [class.active]="current() === 'ru'"
        (click)="select('ru')"
        aria-label="Русский"
      >RU</button>
      <button
        type="button"
        class="lang-btn"
        [class.active]="current() === 'kk'"
        (click)="select('kk')"
        aria-label="Қазақша"
      >KK</button>
    </div>
  `,
  styles: [`
    .lang-toggle {
      display: inline-flex;
      gap: 4px;
      padding: 4px;
      border-radius: 999px;
      background: var(--ion-color-light, #f4f5f8);
    }
    .lang-toggle.compact { gap: 2px; padding: 2px; }
    .lang-btn {
      border: none;
      background: transparent;
      padding: 6px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 600;
      color: var(--ion-color-medium, #92949c);
      cursor: pointer;
      min-width: 36px;
    }
    .lang-toggle.compact .lang-btn { padding: 4px 8px; font-size: 11px; min-width: 28px; }
    .lang-btn.active {
      background: var(--ion-color-primary, #3880ff);
      color: var(--ion-color-primary-contrast, #fff);
    }
  `],
})
export class LanguageToggleComponent {
  @Input() compact = false;

  constructor(private i18n: LocaleService) {}

  current(): Locale {
    return this.i18n.current();
  }

  select(locale: Locale): void {
    this.i18n.set(locale);
  }
}
