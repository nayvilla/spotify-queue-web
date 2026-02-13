export interface Room {
  id: string;
  owner_id: string;
  owner_name: string;
  created_at: string;
  spotify_connected?: boolean;
  spotify_token_expires_at?: string;
}

export interface RoomSettings {
  maxSongsPerUser: number;
  cooldownSeconds: number;
  allowDuplicates: boolean;
  requireVotesToPlay: boolean;
  minVotesThreshold: number;
}

export interface RoomInfo {
  room: Room;
  members: Member[];
  memberCount: number;
}

export interface Member {
  id: string;
  name: string;
  role: 'owner' | 'guest';
  created_at: string;
}

export interface CreateRoomRequest {
  ownerName: string;
}

export interface CreateRoomResponse {
  roomId: string;
  ownerId: string;
}

export interface JoinRoomRequest {
  name: string;
}

export interface JoinRoomResponse {
  userId: string;
}

export interface SuccessResponse {
  success: boolean;
  message?: string;
}
