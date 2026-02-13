export interface SpotifyArtist {
  id: string;
  name: string;
}

export interface SpotifyAlbum {
  id: string;
  name: string;
  images: SpotifyImage[];
  release_date?: string;
}

export interface SpotifyImage {
  url: string;
  height: number;
  width: number;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: SpotifyArtist[];
  album: SpotifyAlbum;
  albumArt?: string;
  duration_ms: number;
  uri: string;
  popularity?: number;
  preview_url?: string;
}

export interface SpotifySearchResponse {
  tracks: SpotifyTrack[];
  total: number;
}

export interface SpotifyAuthStatus {
  connected: boolean;
  isExpired?: boolean;
  expiresAt?: string;
}

export interface SpotifyDisconnectRequest {
  userId: string;
}

export interface SpotifyDisconnectResponse {
  success: boolean;
  message: string;
}
