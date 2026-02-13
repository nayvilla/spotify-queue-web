# Guía de Desarrollo - Siguientes Pasos

## 🚀 Inicio Rápido

El proyecto ya está completamente configurado. Para continuar:

```bash
# Si el servidor no está corriendo:
ng serve

# Navega a:
http://localhost:4200
```

---

## 📋 Implementación Paso a Paso

### PASO 1: Componente de Lista de Miembros

**Archivo**: `src/app/features/room/members-list/members-list.component.ts`

```bash
ng generate component features/room/members-list --standalone
```

**Funcionalidades a implementar**:
- Recibir lista de miembros via `@Input()`
- Mostrar miembros con nombre y rol
- Badge visual para owner (👑) y guest (👤)
- Botón "Expulsar" solo visible para owner
- Usar `RoomService.kickMember()` para expulsar

**Servicios a usar**:
- `RoomService.getMembers()` - obtener lista
- `RoomService.kickMember()` - expulsar miembro
- `AuthService.isOwner()` - verificar permisos

---

### PASO 2: Componente de Cola de Canciones

**Archivo**: `src/app/features/room/queue-list/queue-list.component.ts`

```bash
ng generate component features/room/queue-list --standalone
```

**Funcionalidades a implementar**:
- Listar canciones con toda la información (track_name, artists, album, duration)
- Mostrar votos (upvotes, downvotes, score)
- Botones de votación para todos los usuarios
- Controles owner:
  - ↑ Subir posición
  - ↓ Bajar posición
  - ❌ Eliminar
  - ✓ Marcar como reproducida
  - 🔁 Repetir canción
- Selector para ordenar por "posición" o "votos"
- Usar pipe `duration` para mostrar duración

**Servicios a usar**:
- `QueueService.getQueue(roomId, sortBy)` - listar cola
- `QueueService.voteSong(roomId, itemId, request)` - votar
- `QueueService.moveQueueItem(roomId, itemId, request)` - reordenar
- `QueueService.removeFromQueue(roomId, itemId, userId)` - eliminar
- `QueueService.markAsPlayed(roomId, itemId, request)` - marcar tocada
- `QueueService.repeatSong(roomId, itemId, request)` - repetir

**Ejemplo de uso**:
```typescript
this.queueService.getQueue(this.roomId, 'votes').subscribe({
  next: (response) => {
    this.queueItems = response.items;
  }
});
```

---

### PASO 3: Componente de Búsqueda de Spotify

**Archivo**: `src/app/features/room/spotify-search/spotify-search.component.ts`

```bash
ng generate component features/room/spotify-search --standalone
```

**Funcionalidades a implementar**:
- Input de búsqueda con debounce (300ms)
- Mostrar resultados con:
  - Imagen del álbum
  - Nombre de canción
  - Artistas
  - Álbum
  - Duración (usar pipe `duration`)
- Botón "Agregar" para cada canción
- Manejo de errores:
  - 429 (cooldown activo) - mostrar tiempo restante
  - 409 (duplicado)
  - Límite de canciones alcanzado

**Servicios a usar**:
- `SpotifyService.searchTracks(query, limit)` - buscar
- `QueueService.addToQueue(roomId, request)` - agregar a cola

**Ejemplo de búsqueda con debounce**:
```typescript
searchControl = new FormControl();

ngOnInit() {
  this.searchControl.valueChanges
    .pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => this.spotifyService.searchTracks(query))
    )
    .subscribe(results => {
      this.tracks = results.tracks;
    });
}
```

---

### PASO 4: Integrar Polling de Eventos

**En**: `src/app/features/room/room.component.ts`

El polling ya está iniciado en `ngOnInit()`. Ahora hay que suscribirse a los eventos:

```typescript
ngOnInit() {
  // ... código existente ...
  
  // Suscribirse a eventos
  this.eventsService.events$.subscribe(events => {
    events.forEach(event => {
      this.handleEvent(event);
    });
  });
}

private handleEvent(event: RoomEvent): void {
  switch (event.type) {
    case 'queueUpdated':
      this.loadQueue();
      break;
    case 'memberJoined':
      this.loadMembers();
      this.showNotification('Nuevo miembro se unió');
      break;
    case 'memberLeft':
      this.loadMembers();
      this.showNotification('Un miembro salió');
      break;
    case 'votesChanged':
      this.loadQueue();
      break;
    // ... más casos
  }
}
```

---

### PASO 5: Componente de Configuración

**Archivo**: `src/app/features/room/room-settings/room-settings.component.ts`

```bash
ng generate component features/room/room-settings --standalone
```

**Funcionalidades a implementar**:
- Solo visible para owner
- Formulario con:
  - Max canciones por usuario (number)
  - Cooldown en segundos (number)
  - Permitir duplicados (checkbox)
- Botón "Guardar"
- Mostrar valores actuales al cargar

**Servicios a usar**:
- `RoomService.getSettings(roomId)` - obtener configuración
- `RoomService.updateSettings(roomId, userId, settings)` - actualizar

---

## 🎨 Componentes Shared Reutilizables

### Track Card Component

```bash
ng generate component shared/components/track-card --standalone
```

**Props**:
```typescript
@Input() track!: SpotifyTrack;
@Input() showAddButton = true;
@Input() showVoteButtons = false;
@Output() addToQueue = new EventEmitter<SpotifyTrack>();
@Output() vote = new EventEmitter<{ trackId: string, voteType: 'up' | 'down' }>();
```

### Vote Buttons Component

```bash
ng generate component shared/components/vote-buttons --standalone
```

**Props**:
```typescript
@Input() upvotes!: number;
@Input() downvotes!: number;
@Input() disabled = false;
@Output() vote = new EventEmitter<'up' | 'down'>();
```

---

## 🔄 Flujo de Datos Recomendado

### Room Component (Parent)
```typescript
export class RoomComponent {
  members: Member[] = [];
  queueItems: QueueItem[] = [];
  
  loadMembers() {
    this.roomService.getMembers(this.roomId).subscribe(/* ... */);
  }
  
  loadQueue() {
    this.queueService.getQueue(this.roomId).subscribe(/* ... */);
  }
  
  // Pasar datos a componentes hijos via @Input
  // Escuchar eventos de hijos via @Output
}
```

### Template de Room Component
```html
<mat-sidenav mode="side" opened class="members-sidenav">
  <app-members-list 
    [members]="members"
    [isOwner]="isOwner"
    [currentUserId]="session?.userId"
    (kickMember)="onKickMember($event)"
  />
</mat-sidenav>

<mat-sidenav-content>
  <app-queue-list
    [items]="queueItems"
    [isOwner]="isOwner"
    [currentUserId]="session?.userId"
    (vote)="onVote($event)"
    (move)="onMove($event)"
    (remove)="onRemove($event)"
  />
</mat-sidenav-content>

<mat-sidenav mode="side" opened position="end">
  <app-spotify-search
    [roomId]="roomId"
    [userId]="session?.userId"
    (songAdded)="onSongAdded()"
  />
</mat-sidenav>
```

---

## 🎯 Material Components Recomendados

Ya instalados y listos para usar:

- `MatCardModule` - para tarjetas de canciones
- `MatListModule` - para listas de miembros/canciones
- `MatButtonModule` - botones de acción
- `MatIconModule` - iconos
- `MatFormFieldModule` + `MatInputModule` - búsqueda
- `MatChipsModule` - badges de rol
- `MatTooltipModule` - tooltips informativos
- `MatDialogModule` - confirmaciones
- `MatSnackBarModule` - notificaciones (ya en uso)
- `MatProgressSpinnerModule` - loading
- `MatSlideToggleModule` - para configuración
- `MatSelectModule` - selector de ordenamiento

---

## 🐛 Testing

### Levantar backend local

Asegúrate de tener el backend corriendo:
```bash
# En la carpeta del backend
wrangler dev
```

### Probar flujo completo

1. Abrir `http://localhost:4200`
2. Crear una sala
3. Copiar el código
4. En otra ventana de incógnito, unirse con el código
5. Verificar que aparezcan ambos usuarios
6. Agregar canciones desde ambas ventanas
7. Votar canciones
8. (Owner) Reordenar/eliminar

---

## 📚 Recursos Útiles

- **Angular Material**: https://material.angular.io/components
- **RxJS Operators**: https://rxjs.dev/api/operators
- **Angular Docs**: https://angular.dev

---

## ⚠️ Consideraciones Importantes

1. **Manejo de Errores**: Todos los servicios ya manejan errores, solo mostrar snackbars
2. **Loading States**: Usar `isLoading` flags para spinners
3. **Cooldown**: Guardar timestamp de última canción agregada en componente
4. **Guards**: Las rutas ya están protegidas
5. **Polling**: Ya está configurado, solo suscribirse a `events$`

---

## 🎨 Paleta de Colores

```scss
--spotify-green: #1db954;
--spotify-black: #191414;
--spotify-dark-gray: #282828;
--spotify-gray: #b3b3b3;
```

Usar en templates:
```html
<button mat-raised-button color="primary">Acción</button>
<mat-icon style="color: var(--spotify-green)">music_note</mat-icon>
```

---

**¡El proyecto está listo para continuar! Comienza por el PASO 1 y avanza secuencialmente.** 🚀
