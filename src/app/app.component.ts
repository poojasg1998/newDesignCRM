import { Component, inject } from '@angular/core';
import { ThemeService } from './core/theme.service';
import { IonApp, IonRouterOutlet } from '@ionic/angular';
import { SheetHostComponent } from './shared/sheet-host.component';
import { ToastHostComponent } from './shared/toast-host.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [IonApp, IonRouterOutlet, SheetHostComponent, ToastHostComponent],
  template: `<ion-app><ion-router-outlet></ion-router-outlet><app-sheet-host /><app-toast-host /></ion-app>`,
})
export class AppComponent { private theme = inject(ThemeService); }
