import { Injectable, OnDestroy } from '@angular/core';
import { Observable, Subject, interval, switchMap, takeUntil, catchError, of, BehaviorSubject } from 'rxjs';
import { ApiService } from './api.service';
import { HttpHeaders, HttpParams } from '@angular/common/http';
import { RoomEvent, EventsResponse } from '../models/event.model';
import { SuccessResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class EventsService implements OnDestroy {
  private readonly POLLING_INTERVAL = 4000; // 4 segundos
  private stopPolling$ = new Subject<void>();
  private eventsSubject = new BehaviorSubject<RoomEvent[]>([]);
  private lastEventTimestamp: string | null = null;
  private isPollingActive = false;

  public events$ = this.eventsSubject.asObservable();

  constructor(private api: ApiService) {}

  /**
   * Inicia el polling de eventos para una sala
   */
  startPolling(roomId: string): void {
    if (this.isPollingActive) {
      console.warn('Polling ya está activo');
      return;
    }

    this.isPollingActive = true;
    this.lastEventTimestamp = new Date().toISOString();

    interval(this.POLLING_INTERVAL)
      .pipe(
        switchMap(() => this.fetchEvents(roomId)),
        takeUntil(this.stopPolling$),
        catchError((error) => {
          console.error('Error en polling de eventos:', error);
          return of({ events: [], timestamp: new Date().toISOString() });
        })
      )
      .subscribe((response: EventsResponse) => {
        if (response.events && response.events.length > 0) {
          // Emitir nuevos eventos
          this.eventsSubject.next(response.events);

          // Actualizar último timestamp
          this.lastEventTimestamp = response.timestamp;
        }
      });

    console.log(`Polling iniciado para sala ${roomId}`);
  }

  /**
   * Detiene el polling de eventos
   */
  stopPollingEvents(): void {
    this.stopPolling$.next();
    this.isPollingActive = false;
    this.lastEventTimestamp = null;
    console.log('Polling detenido');
  }

  /**
   * Obtiene eventos desde un timestamp específico
   * GET /rooms/:roomId/events?since=2024-01-01T00:00:00.000Z
   */
  fetchEvents(roomId: string, since?: string): Observable<EventsResponse> {
    const timestamp = since || this.lastEventTimestamp || new Date().toISOString();
    const params = new HttpParams().set('since', timestamp);

    return this.api.get<EventsResponse>(`/rooms/${roomId}/events`, params);
  }

  /**
   * Limpiar eventos antiguos (OWNER ONLY)
   * DELETE /rooms/:roomId/events
   */
  clearEvents(roomId: string, userId: string): Observable<{ success: boolean; deletedCount: number }> {
    const headers = new HttpHeaders({
      'X-User-Id': userId
    });
    return this.api.delete<{ success: boolean; deletedCount: number }>(
      `/rooms/${roomId}/events`,
      headers
    );
  }

  /**
   * Obtiene el último timestamp de eventos
   */
  getLastEventTimestamp(): string | null {
    return this.lastEventTimestamp;
  }

  /**
   * Verifica si el polling está activo
   */
  isPolling(): boolean {
    return this.isPollingActive;
  }

  ngOnDestroy(): void {
    this.stopPollingEvents();
    this.stopPolling$.complete();
    this.eventsSubject.complete();
  }
}
