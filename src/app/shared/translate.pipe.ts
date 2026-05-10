import { ChangeDetectorRef, OnDestroy, Pipe, PipeTransform } from '@angular/core';
import { Subscription } from 'rxjs';
import { LocaleService } from '../services/i18n';

/**
 * Reactive translation pipe. Marked impure so locale changes re-evaluate it on
 * the next change-detection tick; we trigger that tick by markForCheck() on
 * each LocaleService emission.
 */
@Pipe({ name: 't', pure: false, standalone: false })
export class TranslatePipe implements PipeTransform, OnDestroy {
  private sub: Subscription;

  constructor(private i18n: LocaleService, private cdr: ChangeDetectorRef) {
    this.sub = this.i18n.changes.subscribe(() => this.cdr.markForCheck());
  }

  transform(key: string | null | undefined, params?: Record<string, string | number>): string {
    if (!key) return '';
    return this.i18n.t(key, params);
  }

  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }
}
