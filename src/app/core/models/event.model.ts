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
  room_id: string;
  track_id: string;
  track_name: string;
  track_artists?: string;
  track_album?: string;
  played_at: string;
  user_name?: string;
}

export interface HistoryResponse {
  history: HistoryItem[];
  total: number;
}
