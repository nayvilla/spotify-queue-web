import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { HttpHeaders, HttpParams } from '@angular/common/http';
import {
  QueueItem,
  QueueResponse,
  AddToQueueRequest,
  AddToQueueResponse,
  MoveQueueItemRequest,
  MoveQueueItemResponse,
  VoteRequest,
  VoteResponse,
  MarkPlayedRequest,
  RepeatSongRequest,
  RepeatSongResponse
} from '../models/queue-item.model';
import { SuccessResponse } from '../models/api-response.model';
import { HistoryResponse } from '../models/event.model';

@Injectable({
  providedIn: 'root'
})
export class QueueService {

  constructor(private api: ApiService) {}

  /**
   * Listar la cola de canciones
   * GET /rooms/:roomId/queue?sort=position|votes
   */
  getQueue(roomId: string, sortBy: 'position' | 'votes' = 'position'): Observable<QueueResponse> {
    const params = new HttpParams().set('sort', sortBy);
    return this.api.get<QueueResponse>(`/rooms/${roomId}/queue`, params);
  }

  /**
   * Agregar canción a la cola
   * POST /rooms/:roomId/queue
   */
  addToQueue(roomId: string, request: AddToQueueRequest): Observable<AddToQueueResponse> {
    return this.api.post<AddToQueueResponse>(`/rooms/${roomId}/queue`, request);
  }

  /**
   * Reordenar canción en la cola (OWNER ONLY)
   * PATCH /rooms/:roomId/queue/:itemId/move
   */
  moveQueueItem(
    roomId: string,
    itemId: string,
    request: MoveQueueItemRequest
  ): Observable<MoveQueueItemResponse> {
    return this.api.patch<MoveQueueItemResponse>(
      `/rooms/${roomId}/queue/${itemId}/move`,
      request
    );
  }

  /**
   * Eliminar canción de la cola (OWNER ONLY)
   * DELETE /rooms/:roomId/queue/:itemId
   */
  removeFromQueue(roomId: string, itemId: string, userId: string): Observable<SuccessResponse> {
    const headers = new HttpHeaders({
      'X-User-Id': userId
    });
    return this.api.delete<SuccessResponse>(`/rooms/${roomId}/queue/${itemId}`, headers);
  }

  /**
   * Marcar canción como reproducida (OWNER ONLY)
   * POST /rooms/:roomId/queue/:itemId/mark-played
   */
  markAsPlayed(roomId: string, itemId: string, request: MarkPlayedRequest): Observable<SuccessResponse> {
    return this.api.post<SuccessResponse>(
      `/rooms/${roomId}/queue/${itemId}/mark-played`,
      request
    );
  }

  /**
   * Repetir canción (OWNER ONLY)
   * POST /rooms/:roomId/queue/:itemId/repeat
   */
  repeatSong(roomId: string, itemId: string, request: RepeatSongRequest): Observable<RepeatSongResponse> {
    return this.api.post<RepeatSongResponse>(
      `/rooms/${roomId}/queue/${itemId}/repeat`,
      request
    );
  }

  /**
   * Limpiar toda la cola (OWNER ONLY)
   * DELETE /rooms/:roomId/queue
   */
  clearQueue(roomId: string, userId: string): Observable<{ success: boolean; clearedItems: number }> {
    const headers = new HttpHeaders({
      'X-User-Id': userId
    });
    return this.api.delete<{ success: boolean; clearedItems: number }>(
      `/rooms/${roomId}/queue`,
      headers
    );
  }

  /**
   * Votar por una canción
   * POST /rooms/:roomId/queue/:itemId/vote
   */
  voteSong(roomId: string, itemId: string, request: VoteRequest): Observable<VoteResponse> {
    return this.api.post<VoteResponse>(
      `/rooms/${roomId}/queue/${itemId}/vote`,
      request
    );
  }

  /**
   * Obtener historial de reproducción
   * GET /rooms/:roomId/history?limit=50
   */
  getHistory(roomId: string, limit: number = 50): Observable<HistoryResponse> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.api.get<HistoryResponse>(`/rooms/${roomId}/history`, params);
  }
}
