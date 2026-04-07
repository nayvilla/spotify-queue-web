export interface CurrentTrack {
  id: string;
  name: string;
  artists: string[];
  album: string;
  albumArt: string;
  duration_ms: number;
  progress_ms: number;
  source?: 'user' | 'recommendation';
}

export interface PlaybackCurrentResponse {
  playing: boolean;
  currentTrack: CurrentTrack | null;
}

export interface PlaybackPlayRequest {
  userId: string;
  deviceId?: string;
}

export interface PlaybackPlayResponse {
  success: boolean;
  message: string;
  trackId?: string;
}

export interface PlaybackPauseRequest {
  userId: string;  deviceId?: string;}

export interface PlaybackPauseResponse {
  success: boolean;
  message: string;
}

export interface PlaybackResumeRequest {
  userId: string;
}

export interface PlaybackResumeResponse {
  success: boolean;
  message: string;
}

export interface PlaybackNextRequest {
  userId: string;
}

export interface PlaybackNextResponse {
  success: boolean;
  message: string;
  trackId?: string;
}

export interface PlaybackSeekRequest {
  userId: string;
  positionMs: number;
}

export interface PlaybackSeekResponse {
  success: boolean;
  message: string;
  positionMs: number;
}

export interface SpotifyDevice {
  id: string;
  name: string;
  type: string;
  is_active: boolean;
  is_private_session: boolean;
  is_restricted: boolean;
  supports_volume: boolean;
  volume_percent: number;
}

export interface ActiveDevice {
  id: string;
  name: string;
  type: string;
  is_active: boolean;
}

export interface PlaybackDevicesResponse {
  devices: SpotifyDevice[];
  activeDevice: ActiveDevice | null;
}
