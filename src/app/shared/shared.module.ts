import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from './translate.pipe';
import { LanguageToggleComponent } from './language-toggle.component';

@NgModule({
  imports: [CommonModule],
  declarations: [TranslatePipe, LanguageToggleComponent],
  exports: [TranslatePipe, LanguageToggleComponent],
})
export class SharedModule {}
