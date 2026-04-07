export interface QueueItem {
  id: string;
  track_id: string;
  track_name: string;
  added_by_user_id?: string | null;
  added_by_user_name?: string;
  position: number;
  status: 'pending' | 'playing' | 'played';
  created_at: string;
  vote_score: number;
  upvotes?: number;
  downvotes?: number;
  track_artists?: string;
  track_album?: string;
  track_duration_ms?: number;
  track_album_art?: string;
  source?: 'user' | 'recommendation';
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
