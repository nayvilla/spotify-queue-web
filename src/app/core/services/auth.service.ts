import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface UserSession {
  roomId: string;
  userId: string;
  userName: string;
  role: 'owner' | 'guest';
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly STORAGE_KEYS = {
    ROOM_ID: 'spotify_queue_room_id',
    USER_ID: 'spotify_queue_user_id',
    USER_NAME: 'spotify_queue_user_name',
    USER_ROLE: 'spotify_queue_user_role',
  };

  private sessionSubject = new BehaviorSubject<UserSession | null>(this.loadSession());
  public session$ = this.sessionSubject.asObservable();

  constructor() {}

  /**
   * Obtiene la sesión actual desde localStorage
   */
  private loadSession(): UserSession | null {
    const roomId = localStorage.getItem(this.STORAGE_KEYS.ROOM_ID);
    const userId = localStorage.getItem(this.STORAGE_KEYS.USER_ID);
    const userName = localStorage.getItem(this.STORAGE_KEYS.USER_NAME);
    const role = localStorage.getItem(this.STORAGE_KEYS.USER_ROLE) as 'owner' | 'guest';

    if (roomId && userId && userName && role) {
      return { roomId, userId, userName, role };
    }

    return null;
  }

  /**
   * Guarda la sesión de usuario (owner o guest)
   */
  setSession(session: UserSession): void {
    localStorage.setItem(this.STORAGE_KEYS.ROOM_ID, session.roomId);
    localStorage.setItem(this.STORAGE_KEYS.USER_ID, session.userId);
    localStorage.setItem(this.STORAGE_KEYS.USER_NAME, session.userName);
    localStorage.setItem(this.STORAGE_KEYS.USER_ROLE, session.role);

    this.sessionSubject.next(session);
  }

  /**
   * Obtiene la sesión actual
   */
  getSession(): UserSession | null {
    return this.sessionSubject.value;
  }

  /**
   * Obtiene el roomId actual
   */
  getRoomId(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.ROOM_ID);
  }

  /**
   * Obtiene el userId actual
   */
  getUserId(): string | null {
    return localStorage.getItem(this.STORAGE_KEYS.USER_ID);
  }

  /**
   * Obtiene el rol del usuario actual
   */
  getUserRole(): 'owner' | 'guest' | null {
    return localStorage.getItem(this.STORAGE_KEYS.USER_ROLE) as 'owner' | 'guest' | null;
  }

  /**
   * Verifica si el usuario es owner
   */
  isOwner(): boolean {
    return this.getUserRole() === 'owner';
  }

  /**
   * Verifica si el usuario es guest
   */
  isGuest(): boolean {
    return this.getUserRole() === 'guest';
  }

  /**
   * Verifica si hay una sesión activa
   */
  isAuthenticated(): boolean {
    return this.sessionSubject.value !== null;
  }

  /**
   * Limpia la sesión (logout)
   */
  clearSession(): void {
    localStorage.removeItem(this.STORAGE_KEYS.ROOM_ID);
    localStorage.removeItem(this.STORAGE_KEYS.USER_ID);
    localStorage.removeItem(this.STORAGE_KEYS.USER_NAME);
    localStorage.removeItem(this.STORAGE_KEYS.USER_ROLE);

    this.sessionSubject.next(null);
  }
}
