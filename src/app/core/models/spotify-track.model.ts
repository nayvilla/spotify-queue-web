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
  artists: SpotifyArtist[] | string;  // String para respuesta de búsqueda, array para detalle
  album: SpotifyAlbum | string;  // String para respuesta de búsqueda, objeto para detalle
  albumArt?: string;
  duration_ms: number;
  uri: string;
  popularity?: number;
  preview_url?: string;
}

// Respuesta simplificada de búsqueda
export interface SpotifySearchTrack {
  id: string;
  name: string;
  artists: string;
  album: string;
  albumArt: string;
  duration_ms: number;
  uri: string;
}

export interface SpotifySearchResponse {
  tracks: SpotifySearchTrack[];
  total: number;
}

export interface SpotifyAuthStatus {
  connected: boolean;
  isExpired?: boolean;
  expiresAt?: string;
  scope?: string;
  updatedAt?: string;
}

export interface SpotifyDisconnectRequest {
  userId: string;
}

export interface SpotifyDisconnectResponse {
  success: boolean;
  message: string;
}

export interface SpotifyRefreshResponse {
  success: boolean;
  message: string;
  status: SpotifyAuthStatus;
}
