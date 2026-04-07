import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  PlaybackCurrentResponse,
  PlaybackPlayRequest,
  PlaybackPlayResponse,
  PlaybackPauseRequest,
  PlaybackPauseResponse,
  PlaybackResumeRequest,
  PlaybackResumeResponse,
  PlaybackNextRequest,
  PlaybackNextResponse,
  PlaybackSeekRequest,
  PlaybackSeekResponse,
  PlaybackDevicesResponse
} from '../models/playback.model';

@Injectable({
  providedIn: 'root'
})
export class PlaybackService {
  constructor(private api: ApiService) {}

  /**
   * Obtener la canción actual en reproducción
   * GET /rooms/:roomId/playback/current
   */
  getCurrentTrack(roomId: string): Observable<PlaybackCurrentResponse> {
    return this.api.get<PlaybackCurrentResponse>(`/rooms/${roomId}/playback/current`);
  }

  /**
   * Iniciar reproducción de la primera canción pendiente
   * POST /rooms/:roomId/playback/play
   */
  play(roomId: string, request: PlaybackPlayRequest): Observable<PlaybackPlayResponse> {
    return this.api.post<PlaybackPlayResponse>(`/rooms/${roomId}/playback/play`, request);
  }

  /**
   * Pausar la reproducción actual
   * POST /rooms/:roomId/playback/pause
   */
  pause(roomId: string, request: PlaybackPauseRequest): Observable<PlaybackPauseResponse> {
    return this.api.post<PlaybackPauseResponse>(`/rooms/${roomId}/playback/pause`, request);
  }

  /**
   * Reanudar la reproducción (si está pausada)
   * POST /rooms/:roomId/playback/resume
   */
  resume(roomId: string, request: PlaybackResumeRequest): Observable<PlaybackResumeResponse> {
    return this.api.post<PlaybackResumeResponse>(`/rooms/${roomId}/playback/resume`, request);
  }

  /**
   * Reproducir siguiente canción en la cola
   * POST /rooms/:roomId/playback/next
   */
  next(roomId: string, request: PlaybackNextRequest): Observable<PlaybackNextResponse> {
    return this.api.post<PlaybackNextResponse>(`/rooms/${roomId}/playback/next`, request);
  }

  /**
   * Cambiar la posición de reproducción de la canción actual
   * POST /rooms/:roomId/playback/seek
   */
  seek(roomId: string, request: PlaybackSeekRequest): Observable<PlaybackSeekResponse> {
    return this.api.post<PlaybackSeekResponse>(`/rooms/${roomId}/playback/seek`, request);
  }

  /**
   * Obtener dispositivos Spotify activos
   * GET /rooms/:roomId/playback/devices
   */
  getDevices(roomId: string): Observable<PlaybackDevicesResponse> {
    return this.api.get<PlaybackDevicesResponse>(`/rooms/${roomId}/playback/devices`);
  }
}
