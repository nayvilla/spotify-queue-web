import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'create-room',
    loadComponent: () => import('./features/create-room/create-room.component').then(m => m.CreateRoomComponent)
  },
  {
    path: 'join-room',
    loadComponent: () => import('./features/join-room/join-room.component').then(m => m.JoinRoomComponent)
  },
  {
    path: 'room',
    loadComponent: () => import('./features/room/room.component').then(m => m.RoomComponent),
    canActivate: [authGuard]
  },
  {
    path: 'spotify-callback',
    loadComponent: () => import('./features/spotify-callback/spotify-callback.component').then(m => m.SpotifyCallbackComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];
