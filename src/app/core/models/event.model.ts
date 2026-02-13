export interface RoomEvent {
  id: string;
  type: EventType;
  payload: any;
  timestamp: string;
}

export type EventType =
  | 'queueUpdated'
  | 'memberJoined'
  | 'memberLeft'
  | 'memberKicked'
  | 'playerState'
  | 'votesChanged'
  | 'settingsUpdated'
  | 'spotifyConnected'
  | 'spotifyDisconnected';

export interface EventsResponse {
  events: RoomEvent[];
  timestamp: string;
}

export interface HistoryItem {
  id: string;
  track_id: string;
  track_name: string;
  added_by_user_id: string;
  created_at: string;
  status: 'played';
  added_by_name?: string;
  track_artists?: string;
  track_album?: string;
  track_duration_ms?: number;
  track_album_art?: string;
}

export interface HistoryResponse {
  history: HistoryItem[];
  total: number;
}
