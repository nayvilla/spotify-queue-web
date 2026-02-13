import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import { HttpHeaders } from '@angular/common/http';
import {
  CreateRoomRequest,
  CreateRoomResponse,
  JoinRoomRequest,
  JoinRoomResponse,
  RoomInfo,
  Member,
  RoomSettings,
  SuccessResponse
} from '../models/room.model';

@Injectable({
  providedIn: 'root'
})
export class RoomService {

  constructor(private api: ApiService) {}

  /**
   * Crear una nueva sala
   * POST /rooms
   */
  createRoom(ownerName: string): Observable<CreateRoomResponse> {
    const body: CreateRoomRequest = { ownerName };
    return this.api.post<CreateRoomResponse>('/rooms', body);
  }

  /**
   * Unirse a una sala existente
   * POST /rooms/:roomId/join
   */
  joinRoom(roomId: string, name: string): Observable<JoinRoomResponse> {
    const body: JoinRoomRequest = { name };
    return this.api.post<JoinRoomResponse>(`/rooms/${roomId}/join`, body);
  }

  /**
   * Obtener información de la sala
   * GET /rooms/:roomId
   */
  getRoomInfo(roomId: string): Observable<RoomInfo> {
    return this.api.get<RoomInfo>(`/rooms/${roomId}`);
  }

  /**
   * Listar miembros de la sala
   * GET /rooms/:roomId/members
   */
  getMembers(roomId: string): Observable<{ members: Member[] }> {
    return this.api.get<{ members: Member[] }>(`/rooms/${roomId}/members`);
  }

  /**
   * Salir de la sala (solo guests)
   * POST /rooms/:roomId/leave
   */
  leaveRoom(roomId: string, userId: string): Observable<SuccessResponse> {
    return this.api.post<SuccessResponse>(`/rooms/${roomId}/leave`, { userId });
  }

  /**
   * Expulsar un miembro (OWNER ONLY)
   * DELETE /rooms/:roomId/members/:memberId
   */
  kickMember(roomId: string, memberId: string, ownerId: string): Observable<SuccessResponse> {
    const headers = new HttpHeaders({
      'X-User-Id': ownerId
    });
    return this.api.delete<SuccessResponse>(`/rooms/${roomId}/members/${memberId}`, headers);
  }

  /**
   * Obtener configuración de la sala
   * GET /rooms/:roomId/settings
   */
  getSettings(roomId: string): Observable<RoomSettings> {
    return this.api.get<RoomSettings>(`/rooms/${roomId}/settings`);
  }

  /**
   * Actualizar configuración de la sala (OWNER ONLY)
   * POST /rooms/:roomId/settings
   */
  updateSettings(
    roomId: string,
    userId: string,
    settings: Partial<Omit<RoomSettings, 'requireVotesToPlay' | 'minVotesThreshold'>>
  ): Observable<{ success: boolean; settings: RoomSettings }> {
    return this.api.post(`/rooms/${roomId}/settings`, {
      userId,
      ...settings
    });
  }
}
