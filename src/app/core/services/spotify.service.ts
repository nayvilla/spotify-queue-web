import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import {
  SpotifyTrack,
  SpotifySearchResponse,
  SpotifyAuthStatus,
  SpotifyDisconnectRequest,
  SpotifyDisconnectResponse,
  SpotifySearchTrack,
  SpotifyRefreshResponse
} from '../models/spotify-track.model';

@Injectable({
  providedIn: 'root'
})
export class SpotifyService {

  constructor(private api: ApiService) {}

  /**
   * Buscar tracks en Spotify
   * GET /spotify/search?query=song+name&limit=20
   */
  searchTracks(query: string, limit: number = 20): Observable<SpotifySearchResponse> {
    const params = new HttpParams()
      .set('query', query)
      .set('limit', limit.toString());

    return this.api.get<SpotifySearchResponse>('/spotify/search', params);
  }

  /**
   * Obtener información de un track por ID
   * GET /spotify/tracks/:trackId
   */
  getTrackById(trackId: string): Observable<SpotifyTrack> {
    return this.api.get<SpotifyTrack>(`/spotify/tracks/${trackId}`);
  }

  /**
   * Iniciar flujo de autenticación OAuth (OWNER ONLY)
   * GET /auth/spotify/login?roomId=XXX&userId=YYY
   * Redirige a Spotify para autorización
   */
  initiateSpotifyAuth(roomId: string, userId: string): string {
    return `${environment.apiUrl}/auth/spotify/login?roomId=${roomId}&userId=${userId}`;
  }

  /**
   * Obtener estado de conexión de Spotify
   * GET /rooms/:roomId/spotify/status
   */
  getSpotifyStatus(roomId: string): Observable<SpotifyAuthStatus> {
    return this.api.get<SpotifyAuthStatus>(`/rooms/${roomId}/spotify/status`);
  }

  /**
   * Desconectar cuenta de Spotify (OWNER ONLY)
   * POST /rooms/:roomId/spotify/disconnect
   */
  disconnectSpotify(roomId: string, userId: string): Observable<SpotifyDisconnectResponse> {
    const body: SpotifyDisconnectRequest = { userId };
    return this.api.post<SpotifyDisconnectResponse>(
      `/rooms/${roomId}/spotify/disconnect`,
      body
    );
  }

  /**
   * Refrescar token de Spotify automáticamente (OWNER ONLY)
   * POST /rooms/:roomId/spotify/refresh
   */
  refreshSpotifyToken(roomId: string, userId: string): Observable<SpotifyRefreshResponse> {
    return this.api.post<SpotifyRefreshResponse>(
      `/rooms/${roomId}/spotify/refresh`,
      { userId }
    );
  }
}
