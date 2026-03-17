import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent),
  },
  {
    path: 'laws',
    loadComponent: () =>
      import('./components/laws/laws.component').then(m => m.LawsComponent),
  },
  {
    path: 'chatbot',
    loadComponent: () =>
      import('./components/chatbot/chatbot.component').then(m => m.ChatbotComponent),
  },
  {
    path: 'personnel',
    loadComponent: () =>
      import('./components/personnel/personnel.component').then(m => m.PersonnelComponent),
  },
  { path: '**', redirectTo: 'dashboard' },
];
