import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import RU from '../i18n/ru.json';
import KK from '../i18n/kk.json';

export type Locale = 'ru' | 'kk';

const DICTS: Record<Locale, Record<string, string>> = { ru: RU, kk: KK };
const STORAGE_KEY = 'll_locale';

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private locale$ = new BehaviorSubject<Locale>(this.read());

  /** Emits whenever the locale changes — used by TranslatePipe to re-render. */
  readonly changes: Observable<Locale> = this.locale$.asObservable();

  current(): Locale {
    return this.locale$.value;
  }

  set(locale: Locale): void {
    if (locale !== 'ru' && locale !== 'kk') return;
    if (locale === this.locale$.value) return;
    localStorage.setItem(STORAGE_KEY, locale);
    document.documentElement.lang = locale;
    this.locale$.next(locale);
  }

  /**
   * Look up a translation key. Missing keys fall back to the key itself so the
   * UI degrades visibly instead of silently rendering empty strings.
   */
  t(key: string, params?: Record<string, string | number>): string {
    const dict = DICTS[this.locale$.value];
    let value = dict[key];
    if (value === undefined) {
      // Fallback chain: current -> ru -> key. ru is always populated.
      value = DICTS.ru[key] ?? key;
    }
    if (params) {
      for (const [k, v] of Object.entries(params)) {
        value = value.split(`{${k}}`).join(String(v));
      }
    }
    return value;
  }

  /**
   * Returns a random `quote.N` key. Adding more quotes is just an extra
   * entry in ru.json/kk.json — the count is derived from the dictionary,
   * not hard-coded here.
   */
  randomQuoteKey(): string {
    const keys = LocaleService.quoteKeys();
    if (keys.length === 0) return 'quote.1';
    return keys[Math.floor(Math.random() * keys.length)];
  }

  private static cachedQuoteKeys?: string[];
  private static quoteKeys(): string[] {
    if (!this.cachedQuoteKeys) {
      this.cachedQuoteKeys = Object.keys(DICTS.ru).filter(k => k.startsWith('quote.'));
    }
    return this.cachedQuoteKeys;
  }

  private read(): Locale {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'kk' || saved === 'ru') {
      document.documentElement.lang = saved;
      return saved;
    }
    document.documentElement.lang = 'ru';
    return 'ru';
  }
}
