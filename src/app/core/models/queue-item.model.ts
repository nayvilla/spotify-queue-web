export interface QueueItem {
  id: string;
  room_id: string;
  user_id: string;
  track_id: string;
  track_name: string;
  track_artists?: string;
  track_album?: string;
  track_duration_ms?: number;
  track_album_art?: string;
  position: number;
  added_at: string;
  played: boolean;
  played_at?: string;
  upvotes: number;
  downvotes: number;
  score: number;
  user_name?: string;
}

export interface AddToQueueRequest {
  userId: string;
  trackId: string;
  trackName: string;
  trackArtists?: string;
  trackAlbum?: string;
  trackDurationMs?: number;
  trackAlbumArt?: string;
}

export interface AddToQueueResponse {
  id: string;
  position: number;
}

export interface QueueResponse {
  items: QueueItem[];
  sortedBy: 'position' | 'votes';
}

export interface MoveQueueItemRequest {
  userId: string;
  direction: 'up' | 'down';
}

export interface MoveQueueItemResponse {
  success: boolean;
  newPosition: number;
}

export interface VoteRequest {
  userId: string;
  voteType: 'up' | 'down';
}

export interface VoteResponse {
  success: boolean;
  score: number;
  upvotes: number;
  downvotes: number;
}

export interface MarkPlayedRequest {
  userId: string;
}

export interface RepeatSongRequest {
  userId: string;
}

export interface RepeatSongResponse {
  success: boolean;
  newItemId: string;
  position: number;
}
