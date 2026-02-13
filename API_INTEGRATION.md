# Integración de API - Spotify Queue Web

## Base URL
```
http://localhost:8787
```

## Servicios Implementados

### 1. **ApiService** (`core/services/api.service.ts`)
Servicio base para todas las peticiones HTTP. Maneja:
- GET, POST, PATCH, DELETE requests
- Headers por defecto (Content-Type, Accept)
- Manejo centralizado de errores
- Headers personalizados para autenticación (X-User-Id)

### 2. **RoomService** (`core/services/room.service.ts`)
Gestión de salas y miembros.

#### Endpoints implementados:
- ✅ `POST /rooms` - Crear sala
- ✅ `POST /rooms/:roomId/join` - Unirse a sala
- ✅ `GET /rooms/:roomId` - Info de sala
- ✅ `GET /rooms/:roomId/members` - Listar miembros
- ✅ `POST /rooms/:roomId/leave` - Salir de sala
- ✅ `DELETE /rooms/:roomId/members/:memberId` - Expulsar miembro (OWNER)
- ✅ `GET /rooms/:roomId/settings` - Obtener configuración
- ✅ `POST /rooms/:roomId/settings` - Actualizar configuración (OWNER)

### 3. **QueueService** (`core/services/queue.service.ts`)
Gestión de la cola de reproducción.

#### Endpoints implementados:
- ✅ `GET /rooms/:roomId/queue?sort=position|votes` - Listar cola
- ✅ `POST /rooms/:roomId/queue` - Agregar canción
- ✅ `PATCH /rooms/:roomId/queue/:itemId/move` - Reordenar canción (OWNER)
- ✅ `DELETE /rooms/:roomId/queue/:itemId` - Eliminar canción (OWNER)
- ✅ `POST /rooms/:roomId/queue/:itemId/mark-played` - Marcar como reproducida (OWNER)
- ✅ `POST /rooms/:roomId/queue/:itemId/repeat` - Repetir canción (OWNER)
- ✅ `DELETE /rooms/:roomId/queue` - Limpiar cola (OWNER)
- ✅ `POST /rooms/:roomId/queue/:itemId/vote` - Votar canción
- ✅ `GET /rooms/:roomId/history?limit=50` - Historial de reproducción

### 4. **SpotifyService** (`core/services/spotify.service.ts`)
Integración con Spotify y búsqueda de tracks.

#### Endpoints implementados:
- ✅ `GET /spotify/search?query=X&limit=20` - Buscar tracks
- ✅ `GET /spotify/tracks/:trackId` - Obtener track por ID
- ✅ `GET /auth/spotify/login?roomId=X&userId=Y` - Iniciar OAuth (OWNER)
- ✅ `GET /rooms/:roomId/spotify/status` - Estado de conexión
- ✅ `POST /rooms/:roomId/spotify/disconnect` - Desconectar Spotify (OWNER)

### 5. **EventsService** (`core/services/events.service.ts`)
Sistema de eventos en tiempo real mediante polling.

#### Endpoints implementados:
- ✅ `GET /rooms/:roomId/events?since=timestamp` - Polling de eventos
- ✅ `DELETE /rooms/:roomId/events` - Limpiar eventos (OWNER)

#### Características:
- Polling automático cada 4 segundos
- Observable de eventos (`events$`)
- Gestión de timestamps para evitar duplicados
- Start/Stop polling

### 6. **AuthService** (`core/services/auth.service.ts`)
Gestión de sesión de usuario local.

#### Funcionalidades:
- Almacenamiento de sesión en localStorage
- Observable de sesión (`session$`)
- Helpers: `isOwner()`, `isGuest()`, `isAuthenticated()`
- Gestión de roomId, userId, userName, role

## Modelos de Datos

### Room Models (`core/models/room.model.ts`)
```typescript
interface Room {
  id: string;
  owner_id: string;
  owner_name: string;
  created_at: string;
}

interface Member {
  id: string;
  name: string;
  role: 'owner' | 'guest';
  created_at: string;
}

interface RoomSettings {
  maxSongsPerUser: number;
  cooldownSeconds: number;
  allowDuplicates: boolean;
  requireVotesToPlay: boolean;
  minVotesThreshold: number;
}
```

### Queue Models (`core/models/queue-item.model.ts`)
```typescript
interface QueueItem {
  id: string;
  track_id: string;
  track_name: string;
  added_by_user_id: string;
  position: number;
  status: 'pending' | 'playing' | 'played';
  created_at: string;
  vote_score: number;
  // Opcionales
  upvotes?: number;
  downvotes?: number;
  track_artists?: string;
  track_album?: string;
  track_duration_ms?: number;
  track_album_art?: string;
  added_by_name?: string;
}
```

### Spotify Models (`core/models/spotify-track.model.ts`)
```typescript
interface SpotifySearchTrack {
  id: string;
  name: string;
  artists: string;
  album: string;
  albumArt: string;
  duration_ms: number;
  uri: string;
}

interface SpotifyAuthStatus {
  connected: boolean;
  isExpired?: boolean;
  expiresAt?: string;
  scope?: string;
  updatedAt?: string;
}
```

### Event Models (`core/models/event.model.ts`)
```typescript
interface RoomEvent {
  id: string;
  type: EventType;
  payload: any;
  timestamp: string;
}

type EventType =
  | 'queueUpdated'
  | 'memberJoined'
  | 'memberLeft'
  | 'memberKicked'
  | 'playerState'
  | 'votesChanged'
  | 'settingsUpdated'
  | 'spotifyConnected'
  | 'spotifyDisconnected';
```

## Ejemplos de Uso

### Crear una sala
```typescript
this.roomService.createRoom('Juan').subscribe({
  next: (response) => {
    console.log('Sala creada:', response.roomId);
    console.log('Owner ID:', response.ownerId);
  },
  error: (error) => {
    console.error('Error:', error);
  }
});
```

### Agregar canción a la cola
```typescript
const request: AddToQueueRequest = {
  userId: 'user_xyz789',
  trackId: 'spotify:track:123',
  trackName: 'Bohemian Rhapsody'
};

this.queueService.addToQueue('room_abc123', request).subscribe({
  next: (response) => {
    console.log('Canción agregada en posición:', response.position);
  },
  error: (error) => {
    // Manejo de errores: 429 (cooldown), 403 (no en sala), 409 (duplicado)
    console.error('Error:', error);
  }
});
```

### Buscar tracks en Spotify
```typescript
this.spotifyService.searchTracks('bohemian rhapsody', 20).subscribe({
  next: (response) => {
    console.log('Tracks encontrados:', response.tracks);
    console.log('Total:', response.total);
  }
});
```

### Iniciar polling de eventos
```typescript
// En el componente de sala
ngOnInit() {
  this.eventsService.startPolling(this.roomId);
  
  this.eventsService.events$.subscribe(events => {
    events.forEach(event => {
      switch(event.type) {
        case 'queueUpdated':
          this.handleQueueUpdate(event.payload);
          break;
        case 'memberJoined':
          this.handleMemberJoined(event.payload);
          break;
        // ... más casos
      }
    });
  });
}

ngOnDestroy() {
  this.eventsService.stopPollingEvents();
}
```

### Votar por una canción
```typescript
const voteRequest: VoteRequest = {
  userId: 'user_def456',
  voteType: 'up'
};

this.queueService.voteSong(roomId, itemId, voteRequest).subscribe({
  next: (response) => {
    console.log('Nuevo score:', response.score);
    console.log('Upvotes:', response.upvotes);
    console.log('Downvotes:', response.downvotes);
  }
});
```

## Headers Importantes

### Para endpoints de OWNER
Algunos endpoints requieren el header `X-User-Id` para identificar al owner:
```typescript
const headers = new HttpHeaders({
  'X-User-Id': 'user_xyz789'
});

this.api.delete(`/rooms/${roomId}/queue/${itemId}`, headers);
```

## Códigos de Error Comunes

- **400** - Bad Request (parámetros faltantes o inválidos)
- **403** - Forbidden (solo owner puede hacer esto, usuario no en sala)
- **404** - Not Found (sala, miembro, o item no encontrado)
- **409** - Conflict (canción duplicada en cola)
- **429** - Too Many Requests (cooldown activo, límite de canciones alcanzado)
- **500** - Internal Server Error

## Health Check
```typescript
this.api.get<{ ok: boolean; ts: string }>('/health').subscribe(
  response => console.log('API healthy:', response.ok)
);
```

## Notas de Implementación

1. **Autenticación**: El sistema usa localStorage para mantener la sesión del usuario (roomId, userId, userName, role)

2. **Polling**: Los eventos se obtienen mediante polling cada 4 segundos. El servicio mantiene el último timestamp para obtener solo eventos nuevos.

3. **Roles**: 'owner' tiene permisos especiales (eliminar canciones, expulsar miembros, etc). 'guest' puede agregar canciones y votar.

4. **Spotify OAuth**: El owner debe autorizar la app en Spotify. La URL de autorización se genera con `initiateSpotifyAuth()` y se abre en una nueva ventana.

5. **Manejo de Errores**: Todos los servicios usan el `handleError` centralizado del ApiService que extrae mensajes de error del backend.

6. **Base URL**: Configurada en `environment.ts` y `environment.development.ts` como `http://localhost:8787`
