import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { LessonsPageRoutingModule } from './lessons-routing.module';
import { SharedModule } from '../shared/shared.module';

import { LessonsPage } from './lessons.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    LessonsPageRoutingModule,
    SharedModule,
  ],
  declarations: [LessonsPage]
})
export class LessonsPageModule {}
