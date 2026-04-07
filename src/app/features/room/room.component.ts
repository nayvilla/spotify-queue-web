import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { AuthService, UserSession } from '../../core/services/auth.service';
import { EventsService } from '../../core/services/events.service';
import { RoomService } from '../../core/services/room.service';
import { SpotifyService } from '../../core/services/spotify.service';
import { QueueService } from '../../core/services/queue.service';
import { PlaybackService } from '../../core/services/playback.service';
import { SpotifyAuthStatus, SpotifySearchTrack, SpotifyRefreshResponse } from '../../core/models/spotify-track.model';
import { Member } from '../../core/models/room.model';
import { QueueItem } from '../../core/models/queue-item.model';
import { PlaybackCurrentResponse } from '../../core/models/playback.model';
import { AutoRefreshDialogComponent } from './auto-refresh-dialog.component';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatSnackBarModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatDialogModule
  ],
  template: `
    <div class="room-container">
      <!-- Header -->
      <header class="room-header">
        <div class="header-content">
          <div class="header-left">
            <div class="room-badge">
              <mat-icon class="room-icon">radio_button_checked</mat-icon>
              <div class="room-details">
                <span class="room-label">Sala Activa</span>
                <span class="room-id">{{ roomId }}</span>
              </div>
            </div>
          </div>

          <div class="header-center">
            <div class="user-badge">
              <div class="avatar" [class.owner]="isOwner">
                <mat-icon>{{ isOwner ? 'stars' : 'person' }}</mat-icon>
              </div>
              <div class="user-details">
                <span class="user-name">{{ session?.userName }}</span>
                <span class="user-role">{{ isOwner ? 'Anfitrión' : 'Invitado' }}</span>
              </div>
            </div>
          </div>

          <div class="header-right">
            <div class="bitminds-badge">
              <img src="/assets/images/icono_bitminds.png" alt="Bitminds" class="bitminds-logo" />
              <span class="bitminds-text">BITMINDS</span>
            </div>
            <button mat-icon-button (click)="leaveRoom()" class="leave-button">
              <mat-icon>logout</mat-icon>
            </button>
          </div>
        </div>
      </header>

      <!-- Contenido Principal -->
      <div class="room-content">
        <mat-sidenav-container class="sidenav-container">
          <!-- Panel izquierdo: Miembros -->
          <mat-sidenav mode="side" opened class="members-sidenav">
            <div class="section-header">
              <mat-icon class="section-icon">people</mat-icon>
              <h2>Miembros</h2>
              <span class="member-count">{{ members.length }}</span>
            </div>

            <!-- Loading State -->
            <div *ngIf="isLoadingMembers" class="loading-container">
              <mat-spinner diameter="32"></mat-spinner>
            </div>

            <!-- Members List -->
            <div *ngIf="!isLoadingMembers && members.length > 0" class="members-list">
              <div
                *ngFor="let member of members"
                class="member-item"
                [class.is-owner]="member.role === 'owner'"
                [class.is-me]="member.id === session?.userId"
              >
                <div class="member-avatar" [class.owner]="member.role === 'owner'">
                  <mat-icon>{{ member.role === 'owner' ? 'stars' : 'person' }}</mat-icon>
                </div>
                <div class="member-info">
                  <div class="member-name">
                    {{ member.name }}
                    <span *ngIf="member.id === session?.userId" class="you-badge">(Tú)</span>
                  </div>
                  <div class="member-role">
                    {{ member.role === 'owner' ? 'Anfitrión' : 'Invitado' }}
                  </div>
                </div>
                <button
                  *ngIf="isOwner && member.role === 'guest'"
                  mat-icon-button
                  (click)="kickMember(member)"
                  class="kick-button"
                  matTooltip="Expulsar"
                >
                  <mat-icon>remove_circle_outline</mat-icon>
                </button>
              </div>
            </div>

            <!-- Empty State -->
            <p *ngIf="!isLoadingMembers && members.length === 0" class="placeholder">
              No hay miembros en la sala
            </p>
          </mat-sidenav>

          <!-- Contenido central -->
          <mat-sidenav-content>
            <div class="main-content">
              <!-- Spotify Connection Card (OWNER ONLY) -->
              <div *ngIf="isOwner" class="spotify-card" [class.connected]="spotifyStatus?.connected">
                <div class="spotify-card-header">
                  <div class="spotify-header-left">
                    <div class="spotify-icon-wrapper">
                      <mat-icon class="spotify-icon">{{ spotifyStatus?.connected ? 'verified' : 'album' }}</mat-icon>
                    </div>
                    <div class="spotify-title-wrapper">
                      <h3 class="spotify-title">Spotify</h3>
                      <p class="spotify-status">
                        <span class="status-dot" [class.active]="spotifyStatus?.connected"></span>
                        {{ spotifyStatus?.connected ? (spotifyStatus?.isExpired ? 'Token expirado' : 'Conectado') : 'Desconectado' }}
                      </p>
                    </div>
                  </div>
                  <div class="spotify-header-right">
                    <div class="auto-refresh-toggle" *ngIf="spotifyStatus?.connected && !spotifyStatus?.isExpired">
                      <mat-icon class="refresh-icon" [class.rotating]="isRefreshingToken">sync</mat-icon>
                      <mat-slide-toggle
                        [(ngModel)]="spotifyAutoRefreshEnabled"
                        (change)="toggleAutoRefresh()"
                        class="auto-refresh-switch"
                        matTooltip="Renovación automática del token"
                      ></mat-slide-toggle>
                    </div>
                    <mat-spinner *ngIf="isLoadingSpotify" diameter="20" class="loading-spinner"></mat-spinner>
                  </div>
                </div>

                <div class="spotify-card-content">
                  <p *ngIf="!spotifyStatus?.connected" class="help-text">
                    Conecta tu cuenta de Spotify para reproducir música en la sala
                  </p>

                  <div class="spotify-actions">
                    <button
                      *ngIf="!spotifyStatus?.connected || spotifyStatus?.isExpired"
                      mat-flat-button
                      color="primary"
                      (click)="connectSpotify()"
                      [disabled]="isLoadingSpotify"
                      class="spotify-button connect"
                    >
                      <mat-icon>link</mat-icon>
                      {{ spotifyStatus?.isExpired ? 'Reconectar' : 'Conectar' }}
                    </button>

                    <button
                      *ngIf="spotifyStatus?.connected && !spotifyStatus?.isExpired"
                      mat-stroked-button
                      (click)="disconnectSpotify()"
                      [disabled]="isLoadingSpotify"
                      class="spotify-button disconnect"
                    >
                      <mat-icon>link_off</mat-icon>
                      Desconectar
                    </button>
                  </div>

                  <div *ngIf="spotifyStatus?.connected && spotifyStatus?.expiresAt" class="expires-info">
                    <mat-icon class="small-icon">schedule</mat-icon>
                    <span>Expira: {{ spotifyStatus?.expiresAt | date:'short' }}</span>
                  </div>

                  <!-- Mensaje de error si hay problemas -->
                  <div *ngIf="showSpotifyError" class="error-message">
                    <mat-icon>error_outline</mat-icon>
                    <div>
                      <strong>Error al conectar Spotify</strong>
                      <p>Si ves "INVALID_CLIENT", el backend necesita configurar las credenciales de Spotify.</p>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Reproductor de Canciones -->
              <div class="player-section" *ngIf="currentTrack?.currentTrack">
                <mat-card class="player-card">
                  <!-- Album art (Izquierda) -->
                  <div class="player-album-container">
                    <img
                      [src]="currentTrack?.currentTrack?.albumArt || '/assets/images/default-album.png'"
                      [alt]="currentTrack?.currentTrack?.name"
                      class="album-art"
                    />
                  </div>

                  <!-- Contenido (Derecha) -->
                  <div class="player-content">
                    <!-- Device selector -->
                    <div class="device-selector-wrapper" *ngIf="availableDevices.length > 0">
                      <div class="device-selector">
                        <mat-form-field appearance="fill" class="device-field">
                          <mat-label>Selecciona dispositivo</mat-label>
                          <mat-select [(ngModel)]="selectedDeviceId" panelClass="device-panel">
                            <mat-option
                              *ngFor="let device of availableDevices"
                              [value]="device.id"
                              class="device-option"
                            >
                              <span class="device-icon">
                                <mat-icon *ngIf="device.type === 'Computer'">computer</mat-icon>
                                <mat-icon *ngIf="device.type === 'Smartphone'">smartphone</mat-icon>
                                <mat-icon *ngIf="!device.type || (device.type !== 'Computer' && device.type !== 'Smartphone')">devices</mat-icon>
                              </span>
                              <span class="device-name">{{ device.name }}</span>
                              <span class="device-status" *ngIf="device.is_active">● Activo</span>
                            </mat-option>
                          </mat-select>
                        </mat-form-field>
                      </div>
                    </div>

                    <!-- Track info -->
                    <div class="player-track-info">
                      <div class="track-name">{{ currentTrack?.currentTrack?.name }}</div>
                      <div class="track-artists">{{ currentTrack?.currentTrack?.artists?.join(', ') }}</div>
                      <div class="track-album">{{ currentTrack?.currentTrack?.album }}</div>
                    </div>

                    <!-- Progress bar -->
                    <div class="player-progress">
                      <span class="time">{{ formatTime(currentTrack?.currentTrack?.progress_ms || 0) }}</span>
                      <mat-progress-bar
                        mode="determinate"
                        [value]="progressPercentage"
                        (click)="onProgressClick($event)"
                      ></mat-progress-bar>
                      <span class="time">{{ formatTime(currentTrack?.currentTrack?.duration_ms || 0) }}</span>
                    </div>

                    <!-- Player controls -->
                    <div class="player-controls">
                      <button
                        mat-icon-button
                        [disabled]="isLoadingPlayback"
                        (click)="previousTrack()"
                        matTooltip="Anterior"
                      >
                        <mat-icon>skip_previous</mat-icon>
                      </button>

                      <button
                        mat-fab
                        color="primary"
                        *ngIf="!isPlaying"
                        [disabled]="isLoadingPlayback"
                        (click)="isPaused ? resumeTrack() : playTrack()"
                        matTooltip="Reproducir"
                        class="play-button"
                      >
                        <mat-icon>play_arrow</mat-icon>
                      </button>

                      <button
                        mat-fab
                        color="primary"
                        *ngIf="isPlaying"
                        [disabled]="isLoadingPlayback"
                        (click)="pauseTrack()"
                        matTooltip="Pausar"
                        class="play-button"
                      >
                        <mat-icon>pause</mat-icon>
                      </button>

                      <button
                        mat-icon-button
                        [disabled]="isLoadingPlayback"
                        (click)="nextTrack()"
                        matTooltip="Siguiente"
                      >
                        <mat-icon>skip_next</mat-icon>
                      </button>
                    </div>
                  </div>
                </mat-card>
              </div>

              <!-- Cola de canciones -->
              <div class="queue-section">
                <div class="section-header">
                  <mat-icon class="section-icon">queue_music</mat-icon>
                  <h2>Cola de Canciones</h2>
                  <button
                    mat-icon-button
                    class="sort-button"
                    [matTooltip]="sortBy === 'position' ? 'Ordenar por votos' : 'Ordenar por posición'"
                    (click)="sortBy = sortBy === 'position' ? 'votes' : 'position'; loadQueue()">
                    <mat-icon>{{ sortBy === 'position' ? 'sort' : 'trending_up' }}</mat-icon>
                  </button>
                </div>

                <!-- Loading state -->
                <div *ngIf="isLoadingQueue" class="loading-container">
                  <mat-spinner diameter="40"></mat-spinner>
                  <p>Cargando cola...</p>
                </div>

                <!-- Empty state -->
                <div *ngIf="!isLoadingQueue && queueItems.length === 0" class="empty-state">
                  <mat-icon class="empty-icon">music_note</mat-icon>
                  <p class="empty-title">No hay canciones en la cola</p>
                  <p class="empty-subtitle">Busca y agrega canciones para empezar</p>
                </div>

                <!-- Queue items -->
                <div *ngIf="!isLoadingQueue && queueItems.length > 0" class="queue-list">
                  <div *ngFor="let item of queueItems" class="queue-item" [class.playing]="item.status === 'playing'" [class.played]="item.status === 'played'">
                    <!-- Position badge -->
                    <div class="position-badge">
                      <span class="position-number">{{ item.position }}</span>
                    </div>

                    <!-- Album art -->
                    <div class="album-art">
                      <img [src]="item.track_album_art || '/assets/images/default-album.png'" [alt]="item.track_name" />
                      <div class="status-indicator" *ngIf="item.status === 'playing'">
                        <mat-icon>play_arrow</mat-icon>
                      </div>
                    </div>

                    <!-- Track info -->
                    <div class="track-info">
                      <div class="track-name">{{ item.track_name }}</div>
                      <div class="track-artist">{{ item.track_artists }}</div>
                      <div class="track-meta">
                        <span class="added-by" [class.recommendation]="!item.added_by_user_id || item.source === 'recommendation'">
                          {{ !item.added_by_user_id || item.source === 'recommendation' ? 'Recomendación del sistema' : 'Agregada por ' + item.added_by_user_name }}
                        </span>
                        <span class="duration" *ngIf="item.track_duration_ms">{{ item.track_duration_ms / 1000 / 60 | number:'1.0-0' }}:{{ (item.track_duration_ms / 1000) % 60 | number:'2.0-0' }}</span>
                      </div>
                    </div>

                    <!-- Status badge -->
                    <div class="status-badge" *ngIf="item.status !== 'pending'">
                      <span class="status-text" [class.playing]="item.status === 'playing'" [class.played]="item.status === 'played'">
                        {{ item.status === 'playing' ? 'Reproduciendo' : 'Reproducida' }}
                      </span>
                    </div>

                    <!-- Voting section -->
                    <div class="voting-section">
                      <button
                        mat-icon-button
                        class="vote-button upvote"
                        (click)="voteSong(item, 'up')"
                        [disabled]="item.status !== 'pending'">
                        <mat-icon>thumb_up</mat-icon>
                      </button>
                      <span class="vote-count" [class.positive]="item.vote_score > 0" [class.negative]="item.vote_score < 0">
                        {{ item.vote_score > 0 ? '+' : '' }}{{ item.vote_score }}
                      </span>
                      <button
                        mat-icon-button
                        class="vote-button downvote"
                        (click)="voteSong(item, 'down')"
                        [disabled]="item.status !== 'pending'">
                        <mat-icon>thumb_down</mat-icon>
                      </button>
                    </div>

                    <!-- Owner controls -->
                    <div class="owner-controls" *ngIf="isOwner && item.status === 'pending'">
                      <button
                        mat-icon-button
                        class="control-button"
                        matTooltip="Mover arriba"
                        (click)="moveQueueItem(item, 'up')"
                        [disabled]="item.position === 1">
                        <mat-icon>arrow_upward</mat-icon>
                      </button>
                      <button
                        mat-icon-button
                        class="control-button"
                        matTooltip="Mover abajo"
                        (click)="moveQueueItem(item, 'down')"
                        [disabled]="isLastPendingItem(item)">
                        <mat-icon>arrow_downward</mat-icon>
                      </button>
                      <button
                        mat-icon-button
                        class="control-button mark-playing"
                        matTooltip="Marcar como reproduciendo"
                        (click)="markAsPlayed(item)">
                        <mat-icon>play_circle</mat-icon>
                      </button>
                      <button
                        mat-icon-button
                        class="control-button delete"
                        matTooltip="Eliminar de la cola"
                        (click)="removeFromQueue(item)">
                        <mat-icon>delete</mat-icon>
                      </button>
                    </div>

                    <!-- Repeat button for played songs (owner only) -->
                    <div class="owner-controls" *ngIf="isOwner && item.status === 'played'">
                      <button
                        mat-icon-button
                        class="control-button repeat"
                        matTooltip="Repetir canción"
                        (click)="repeatSong(item)">
                        <mat-icon>repeat</mat-icon>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </mat-sidenav-content>

          <!-- Panel derecho: Búsqueda -->
          <mat-sidenav mode="side" opened position="end" class="search-sidenav">
            <div class="section-header">
              <mat-icon class="section-icon">search</mat-icon>
              <h2>Buscar Canciones</h2>
            </div>

            <!-- Search input -->
            <div class="search-container">
              <mat-form-field appearance="outline" class="search-field">
                <mat-label>Buscar en Spotify</mat-label>
                <input
                  matInput
                  [(ngModel)]="searchQuery"
                  (keyup.enter)="searchSpotifyTracks()"
                  (keydown.escape)="$event.stopPropagation()"
                  placeholder="Nombre de la canción o artista..."
                  [disabled]="isSearching">
                <mat-icon matPrefix>search</mat-icon>
                <button
                  mat-icon-button
                  matSuffix
                  *ngIf="searchQuery"
                  (click)="clearSearch()"
                  [disabled]="isSearching">
                  <mat-icon>close</mat-icon>
                </button>
              </mat-form-field>
              <button
                mat-raised-button
                class="search-button"
                (click)="searchSpotifyTracks()"
                [disabled]="!searchQuery.trim() || isSearching">
                <mat-icon>search</mat-icon>
                Buscar
              </button>
            </div>

            <!-- Loading state -->
            <div *ngIf="isSearching" class="loading-container">
              <mat-spinner diameter="40"></mat-spinner>
              <p>Buscando...</p>
            </div>

            <!-- Empty state -->
            <div *ngIf="!isSearching && !hasSearched" class="empty-state">
              <mat-icon class="empty-icon">library_music</mat-icon>
              <p class="empty-title">Busca tu música favorita</p>
              <p class="empty-subtitle">Busca canciones en Spotify y agrégalas a la cola</p>
            </div>

            <!-- No results -->
            <div *ngIf="!isSearching && hasSearched && searchResults.length === 0" class="empty-state">
              <mat-icon class="empty-icon">search_off</mat-icon>
              <p class="empty-title">No se encontraron resultados</p>
              <p class="empty-subtitle">Intenta con otro término de búsqueda</p>
            </div>

            <!-- Search results -->
            <div *ngIf="!isSearching && searchResults.length > 0" class="search-results">
              <p class="results-count">{{ searchResults.length }} resultados</p>
              <div class="results-list">
                <div *ngFor="let track of searchResults" class="search-result-item">
                  <!-- Album art -->
                  <div class="result-album-art">
                    <img [src]="track.albumArt || '/assets/images/default-album.png'" [alt]="track.name" />
                  </div>

                  <!-- Track info -->
                  <div class="result-track-info">
                    <div class="result-track-name">{{ track.name }}</div>
                    <div class="result-track-artist">{{ track.artists }}</div>
                    <div class="result-track-meta">
                      <span class="result-album">{{ track.album }}</span>
                      <span class="result-duration">{{ track.duration_ms / 1000 / 60 | number:'1.0-0' }}:{{ (track.duration_ms / 1000) % 60 | number:'2.0-0' }}</span>
                    </div>
                  </div>

                  <!-- Add button -->
                  <button
                    mat-icon-button
                    class="add-button"
                    matTooltip="Agregar a la cola"
                    (click)="addTrackToQueue(track)">
                    <mat-icon>add_circle</mat-icon>
                  </button>
                </div>
              </div>
            </div>
          </mat-sidenav>
        </mat-sidenav-container>
      </div>
    </div>
  `,
  styles: [`
    .room-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
      background: linear-gradient(to bottom, #0a0a0a 0%, #121212 100%);
    }

    /* ============================================
       HEADER - Estilo Apple Minimalista
       ============================================ */
    .room-header {
      background: rgba(18, 18, 18, 0.7);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
      position: sticky;
      top: 0;
      z-index: 1000;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    .header-content {
      max-width: 1600px;
      margin: 0 auto;
      padding: 0.75rem 2rem;
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      gap: 2rem;
    }

    .header-left {
      display: flex;
      align-items: center;
    }

    .header-center {
      display: flex;
      justify-content: center;
    }

    .header-right {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 1rem;
    }

    /* Room Badge */
    .room-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1rem;
      background: rgba(29, 185, 84, 0.08);
      border: 1px solid rgba(29, 185, 84, 0.2);
      border-radius: 12px;
      transition: all 0.3s ease;
    }

    .room-badge:hover {
      background: rgba(29, 185, 84, 0.12);
      border-color: rgba(29, 185, 84, 0.3);
    }

    .room-icon {
      color: #1db954;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .room-details {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .room-label {
      font-size: 0.7rem;
      color: rgba(255, 255, 255, 0.5);
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .room-id {
      font-size: 0.9rem;
      color: white;
      font-weight: 600;
      font-family: 'SF Mono', 'Monaco', monospace;
    }

    /* User Badge */
    .user-badge {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem 1.25rem;
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 50px;
      transition: all 0.3s ease;
    }

    .user-badge:hover {
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.12);
    }

    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    }

    .avatar.owner {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      box-shadow: 0 0 20px rgba(245, 87, 108, 0.4);
    }

    .avatar mat-icon {
      color: white;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .user-details {
      display: flex;
      flex-direction: column;
      gap: 0.125rem;
    }

    .user-name {
      font-size: 0.95rem;
      color: white;
      font-weight: 600;
    }

    .user-role {
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.5);
      font-weight: 500;
    }

    /* Bitminds Badge */
    .bitminds-badge {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.4rem 0.9rem;
      background: rgba(255, 255, 255, 0.04);
      border-radius: 10px;
      opacity: 0.6;
      transition: all 0.3s ease;
    }

    .bitminds-badge:hover {
      opacity: 1;
      background: rgba(255, 255, 255, 0.06);
    }

    .bitminds-logo {
      width: 16px;
      height: 16px;
      object-fit: contain;
    }

    .bitminds-text {
      color: rgba(255, 255, 255, 0.8);
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 1px;
    }

    .leave-button {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      transition: all 0.3s ease;
    }

    .leave-button:hover {
      background: rgba(244, 67, 54, 0.1);
    }

    .leave-button mat-icon {
      color: rgba(255, 255, 255, 0.7);
      transition: color 0.3s ease;
    }

    .leave-button:hover mat-icon {
      color: #f44336;
    }

    /* ============================================
       CONTENT AREA
       ============================================ */
    .room-content {
      flex: 1;
      overflow: hidden;
    }

    .sidenav-container {
      height: 100%;
      background-color: transparent;
    }

    .members-sidenav, .search-sidenav {
      background: rgba(18, 18, 18, 0.6);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border: none;
      padding: 1.5rem;
    }

    .members-sidenav {
      width: 280px;
      border-right: 1px solid rgba(255, 255, 255, 0.05);
    }

    .search-sidenav {
      width: 380px;
      border-left: 1px solid rgba(255, 255, 255, 0.05);
    }

    .main-content {
      padding: 2rem;
      height: 100%;
      overflow-y: auto;
      max-width: 1200px;
      margin: 0 auto;
    }

    /* Section Headers */
    .section-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .section-icon {
      color: #1db954;
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .section-header h2 {
      margin: 0;
      color: white;
      font-size: 1.25rem;
      font-weight: 600;
      letter-spacing: -0.3px;
      flex: 1;
    }

    .member-count {
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 28px;
      height: 28px;
      padding: 0 0.5rem;
      background: rgba(29, 185, 84, 0.15);
      color: #1db954;
      border-radius: 14px;
      font-size: 0.85rem;
      font-weight: 600;
    }

    /* ============================================
       MEMBERS LIST
       ============================================ */
    .loading-container {
      display: flex;
      justify-content: center;
      padding: 2rem;
    }

    .members-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .member-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.04);
      border-radius: 12px;
      transition: all 0.3s ease;
      position: relative;
    }

    .member-item:hover {
      background: rgba(255, 255, 255, 0.04);
      border-color: rgba(255, 255, 255, 0.08);
      transform: translateX(2px);
    }

    .member-item.is-owner {
      background: rgba(29, 185, 84, 0.05);
      border-color: rgba(29, 185, 84, 0.15);
    }

    .member-item.is-owner:hover {
      background: rgba(29, 185, 84, 0.08);
      border-color: rgba(29, 185, 84, 0.25);
    }

    .member-item.is-me {
      background: rgba(66, 133, 244, 0.05);
      border-color: rgba(66, 133, 244, 0.2);
    }

    .member-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .member-avatar.owner {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      box-shadow: 0 0 15px rgba(245, 87, 108, 0.3);
    }

    .member-avatar mat-icon {
      color: white;
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .member-info {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .member-name {
      color: white;
      font-size: 0.95rem;
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .you-badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      background: rgba(66, 133, 244, 0.2);
      color: #4285f4;
      border-radius: 6px;
      font-size: 0.7rem;
      font-weight: 600;
    }

    .member-role {
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.8rem;
      font-weight: 500;
    }

    .kick-button {
      width: 32px;
      height: 32px;
      flex-shrink: 0;
      opacity: 0;
      transition: all 0.3s ease;
    }

    .member-item:hover .kick-button {
      opacity: 1;
    }

    .kick-button mat-icon {
      color: rgba(244, 67, 54, 0.7);
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .kick-button:hover {
      background: rgba(244, 67, 54, 0.1);
    }

    .kick-button:hover mat-icon {
      color: #f44336;
    }

    /* ============================================
       SPOTIFY CARD - Apple Style
       ============================================ */
    .spotify-card {
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 20px;
      padding: 1.75rem;
      margin-bottom: 2rem;
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }

    .spotify-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, transparent, rgba(29, 185, 84, 0.3), transparent);
      opacity: 0;
      transition: opacity 0.4s ease;
    }

    .spotify-card.connected {
      background: rgba(29, 185, 84, 0.05);
      border-color: rgba(29, 185, 84, 0.2);
      box-shadow: 0 8px 32px rgba(29, 185, 84, 0.1);
    }

    .spotify-card.connected::before {
      opacity: 1;
      background: linear-gradient(90deg, transparent, #1db954, transparent);
    }

    .spotify-card:hover {
      background: rgba(255, 255, 255, 0.04);
      border-color: rgba(255, 255, 255, 0.1);
      transform: translateY(-2px);
    }

    .spotify-card.connected:hover {
      background: rgba(29, 185, 84, 0.08);
      border-color: rgba(29, 185, 84, 0.3);
    }

    .spotify-card-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1.5rem;
    }

    .spotify-header-left {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .spotify-icon-wrapper {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: linear-gradient(135deg, rgba(29, 185, 84, 0.15), rgba(29, 185, 84, 0.05));
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
    }

    .spotify-card.connected .spotify-icon-wrapper {
      background: linear-gradient(135deg, rgba(29, 185, 84, 0.25), rgba(29, 185, 84, 0.15));
      box-shadow: 0 4px 16px rgba(29, 185, 84, 0.2);
    }

    .spotify-icon {
      color: #1db954;
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .spotify-title-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .spotify-title {
      margin: 0;
      color: white;
      font-size: 1.15rem;
      font-weight: 600;
      letter-spacing: -0.3px;
    }

    .spotify-status {
      margin: 0;
      font-size: 0.85rem;
      color: rgba(255, 255, 255, 0.5);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 500;
    }

    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      transition: all 0.3s ease;
    }

    .status-dot.active {
      background: #1db954;
      box-shadow: 0 0 8px rgba(29, 185, 84, 0.6);
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.6; }
    }

    .spotify-card-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .help-text {
      margin: 0;
      font-size: 0.9rem;
      color: rgba(255, 255, 255, 0.6);
      line-height: 1.5;
    }

    .spotify-actions {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }

    .spotify-button {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
      padding: 0.6rem 1.5rem;
      border-radius: 12px;
      transition: all 0.3s ease;
      text-transform: none;
      letter-spacing: 0.3px;
    }

    .spotify-button.connect {
      background: #1db954;
      color: white;
      box-shadow: 0 4px 12px rgba(29, 185, 84, 0.3);
    }

    .spotify-button.connect:hover:not(:disabled) {
      background: #1ed760;
      box-shadow: 0 6px 20px rgba(29, 185, 84, 0.4);
      transform: translateY(-1px);
    }

    .spotify-button.disconnect {
      border: 1.5px solid rgba(244, 67, 54, 0.4);
      color: #ff6b6b;
    }

    .spotify-button.disconnect:hover:not(:disabled) {
      background: rgba(244, 67, 54, 0.1);
      border-color: rgba(244, 67, 54, 0.6);
    }

    .spotify-button mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .loading-spinner {
      color: #1db954;
    }

    .auto-refresh-toggle {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 4px 12px;
      background: rgba(29, 185, 84, 0.1);
      border-radius: 8px;
      border: 1px solid rgba(29, 185, 84, 0.2);
      transition: all 0.3s ease;
    }

    .auto-refresh-toggle:hover {
      background: rgba(29, 185, 84, 0.15);
      border-color: rgba(29, 185, 84, 0.3);
    }

    .refresh-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #b3b3b3;
      transition: color 0.3s ease;
    }

    .refresh-icon.rotating {
      color: #1db954;
      animation: spin 1s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .auto-refresh-switch {
      transform: scale(0.8);
      margin: 0 -4px;
    }

    .auto-refresh-switch ::ng-deep {
      .mdc-switch__track {
        background-color: rgba(255, 255, 255, 0.1) !important;
      }

      .mdc-switch--checked .mdc-switch__track {
        background-color: rgba(29, 185, 84, 0.3) !important;
      }

      .mdc-switch__handle-track {
        background-color: rgba(255, 255, 255, 0.4) !important;
      }

      .mdc-switch--checked .mdc-switch__handle-track {
        background-color: #1db954 !important;
      }
    }

    .expires-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.8rem;
      color: rgba(255, 255, 255, 0.4);
      padding: 0.75rem 1rem;
      background: rgba(255, 255, 255, 0.02);
      border-radius: 10px;
      border: 1px solid rgba(255, 255, 255, 0.05);
    }

    .small-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }

    .error-message {
      display: flex;
      gap: 0.75rem;
      padding: 1rem 1.25rem;
      background: rgba(244, 67, 54, 0.08);
      border: 1px solid rgba(244, 67, 54, 0.2);
      border-radius: 12px;
      color: #ff6b6b;
    }

    .error-message mat-icon {
      color: #ff6b6b;
      flex-shrink: 0;
    }

    .error-message strong {
      display: block;
      margin-bottom: 0.5rem;
      color: white;
      font-weight: 600;
    }

    .error-message p {
      margin: 0;
      font-size: 0.85rem;
      line-height: 1.5;
      color: rgba(255, 255, 255, 0.7);
    }

    /* ============================================
       QUEUE SECTION
       ============================================ */
    .queue-section {
      background: rgba(255, 255, 255, 0.02);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 20px;
      padding: 2rem;
      min-height: 400px;
      transition: all 0.3s ease;
    }

    .queue-section:hover {
      background: rgba(255, 255, 255, 0.03);
      border-color: rgba(255, 255, 255, 0.08);
    }

    .placeholder {
      color: rgba(255, 255, 255, 0.3);
      text-align: center;
      padding: 3rem 2rem;
      font-style: italic;
      font-size: 0.95rem;
    }

    /* ============================================
       QUEUE SECTION
       ============================================ */
    .queue-section {
      flex: 1;
      overflow-y: auto;
    }

    .sort-button {
      margin-left: auto;
      color: rgba(255, 255, 255, 0.6);
      transition: all 0.3s ease;
    }

    .sort-button:hover {
      color: #1db954;
      background: rgba(29, 185, 84, 0.1);
    }

    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      gap: 1rem;
    }

    .loading-container p {
      color: rgba(255, 255, 255, 0.5);
      font-size: 0.9rem;
    }

    .empty-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem 2rem;
      text-align: center;
    }

    .empty-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: rgba(255, 255, 255, 0.2);
      margin-bottom: 1rem;
    }

    .empty-title {
      font-size: 1.1rem;
      font-weight: 600;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 0.5rem;
    }

    .empty-subtitle {
      font-size: 0.9rem;
      color: rgba(255, 255, 255, 0.4);
    }

    .queue-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      padding: 1rem;
    }

    .queue-item {
      position: relative;
      display: grid;
      grid-template-columns: 48px 72px 1fr auto auto auto;
      gap: 1rem;
      align-items: center;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.02);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 16px;
      transition: all 0.3s ease;
    }

    .queue-item:hover {
      background: rgba(255, 255, 255, 0.04);
      border-color: rgba(255, 255, 255, 0.1);
      transform: translateY(-2px);
    }

    .queue-item.playing {
      background: rgba(29, 185, 84, 0.08);
      border-color: rgba(29, 185, 84, 0.3);
    }

    .queue-item.played {
      opacity: 0.5;
    }

    .position-badge {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 40px;
      height: 40px;
      background: rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      font-weight: 700;
      font-size: 1.1rem;
      color: #1db954;
    }

    .queue-item.playing .position-badge {
      background: rgba(29, 185, 84, 0.2);
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% {
        opacity: 1;
        transform: scale(1);
      }
      50% {
        opacity: 0.8;
        transform: scale(1.05);
      }
    }

    .album-art {
      position: relative;
      width: 64px;
      height: 64px;
      border-radius: 10px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.05);
    }

    .album-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .status-indicator {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(29, 185, 84, 0.9);
      backdrop-filter: blur(10px);
    }

    .status-indicator mat-icon {
      color: white;
      font-size: 32px;
      width: 32px;
      height: 32px;
      animation: playPulse 1.5s ease-in-out infinite;
    }

    @keyframes playPulse {
      0%, 100% {
        transform: scale(1);
      }
      50% {
        transform: scale(1.2);
      }
    }

    .track-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      min-width: 0;
    }

    .track-name {
      font-weight: 600;
      font-size: 1rem;
      color: white;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-artist {
      font-size: 0.85rem;
      color: rgba(255, 255, 255, 0.6);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .track-meta {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.4);
    }

    .added-by {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
    }

    .added-by.recommendation {
      color: #1db954;
      font-weight: 500;
      letter-spacing: 0.3px;
    }

    .status-badge {
      padding: 0.4rem 0.8rem;
      border-radius: 8px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-text.playing {
      color: #1db954;
      background: rgba(29, 185, 84, 0.15);
      border: 1px solid rgba(29, 185, 84, 0.3);
    }

    .status-text.played {
      color: rgba(255, 255, 255, 0.5);
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .voting-section {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.5rem;
      background: rgba(255, 255, 255, 0.03);
      border-radius: 12px;
    }

    .vote-button {
      width: 32px !important;
      height: 32px !important;
      color: rgba(255, 255, 255, 0.4);
      transition: all 0.3s ease;
      padding: 0 !important;
      min-width: 32px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .vote-button:not([disabled]):hover.upvote {
      color: #1db954;
      background: rgba(29, 185, 84, 0.1);
    }

    .vote-button:not([disabled]):hover.downvote {
      color: #ff4444;
      background: rgba(255, 68, 68, 0.1);
    }

    .vote-button[disabled] {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .vote-count {
      min-width: 32px;
      text-align: center;
      font-weight: 700;
      font-size: 0.95rem;
      color: rgba(255, 255, 255, 0.6);
    }

    .vote-count.positive {
      color: #1db954;
    }

    .vote-count.negative {
      color: #ff4444;
    }

    .owner-controls {
      display: flex;
      gap: 0.25rem;
      opacity: 0;
      transition: opacity 0.3s ease;
    }

    .queue-item:hover .owner-controls {
      opacity: 1;
    }

    .control-button {
      width: 32px !important;
      height: 32px !important;
      color: rgba(255, 255, 255, 0.5);
      transition: all 0.3s ease;
      padding: 0 !important;
      min-width: 32px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .control-button:hover {
      color: white;
      background: rgba(255, 255, 255, 0.1);
    }

    .control-button.mark-playing:hover {
      color: #1db954;
      background: rgba(29, 185, 84, 0.15);
    }

    .control-button.delete:hover {
      color: #ff4444;
      background: rgba(255, 68, 68, 0.15);
    }

    .control-button.repeat:hover {
      color: #1db954;
      background: rgba(29, 185, 84, 0.15);
    }

    .control-button[disabled] {
      opacity: 0.3;
      cursor: not-allowed;
    }

    /* ============================================
       SEARCH SECTION
       ============================================ */
    .search-container {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .search-field {
      width: 100%;
    }

    .search-field ::ng-deep .mat-mdc-form-field-focus-overlay {
      background-color: rgba(29, 185, 84, 0.05);
    }

    .search-field ::ng-deep .mat-mdc-text-field-wrapper {
      background: rgba(255, 255, 255, 0.03);
      border-radius: 12px;
    }

    .search-field ::ng-deep .mdc-notched-outline__leading,
    .search-field ::ng-deep .mdc-notched-outline__notch,
    .search-field ::ng-deep .mdc-notched-outline__trailing {
      border-color: rgba(255, 255, 255, 0.1) !important;
    }

    .search-field ::ng-deep .mdc-text-field--focused .mdc-notched-outline__leading,
    .search-field ::ng-deep .mdc-text-field--focused .mdc-notched-outline__notch,
    .search-field ::ng-deep .mdc-text-field--focused .mdc-notched-outline__trailing {
      border-color: #1db954 !important;
    }

    .search-field ::ng-deep .mat-mdc-form-field-label {
      color: rgba(255, 255, 255, 0.7) !important;
    }

    .search-field ::ng-deep .mat-mdc-input-element {
      color: rgb(255, 255, 255) !important;
      caret-color: #1db954 !important;
    }

    .search-field ::ng-deep .mat-mdc-input-element::placeholder {
      color: rgba(255, 255, 255, 0.4) !important;
    }

    .search-field ::ng-deep .mat-icon {
      color: rgba(255, 255, 255, 0.6) !important;
    }

    .search-button {
      width: 100%;
      padding: 0.75rem;
      background: linear-gradient(135deg, #1db954 0%, #1ed760 100%);
      color: white;
      font-weight: 600;
      border-radius: 12px;
      transition: all 0.3s ease;
    }

    .search-button:hover:not([disabled]) {
      background: linear-gradient(135deg, #1ed760 0%, #1db954 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 16px rgba(29, 185, 84, 0.3);
    }

    .search-button[disabled] {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .search-button mat-icon {
      margin-right: 0.5rem;
    }

    .results-count {
      padding: 0.75rem 1rem;
      font-size: 0.85rem;
      color: rgba(255, 255, 255, 0.6);
      font-weight: 600;
      border-bottom: 1px solid rgba(255, 255, 255, 0.05);
    }

    .search-results {
      flex: 1;
      overflow-y: auto;
    }

    .results-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      padding: 1rem;
    }

    .search-result-item {
      display: grid;
      grid-template-columns: 56px 1fr auto;
      gap: 0.75rem;
      align-items: center;
      padding: 0.75rem;
      background: rgba(255, 255, 255, 0.02);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.05);
      border-radius: 12px;
      transition: all 0.3s ease;
    }

    .search-result-item:hover {
      background: rgba(255, 255, 255, 0.04);
      border-color: rgba(255, 255, 255, 0.1);
      transform: translateY(-2px);
    }

    .result-album-art {
      width: 48px;
      height: 48px;
      border-radius: 8px;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.05);
    }

    .result-album-art img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .result-track-info {
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      min-width: 0;
    }

    .result-track-name {
      font-weight: 600;
      font-size: 0.95rem;
      color: white;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .result-track-artist {
      font-size: 0.8rem;
      color: rgba(255, 255, 255, 0.6);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .result-track-meta {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.7rem;
      color: rgba(255, 255, 255, 0.4);
    }

    .result-album {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: 150px;
    }

    .add-button {
      width: 40px !important;
      height: 40px !important;
      color: #1db954;
      transition: all 0.3s ease;
      padding: 0 !important;
      min-width: 40px !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
    }

    .add-button:hover {
      background: rgba(29, 185, 84, 0.15);
      transform: scale(1.1);
    }

    .add-button mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    /* ============================================
       RESPONSIVE
       ============================================ */
    @media (max-width: 1024px) {
      .members-sidenav,
      .search-sidenav {
        display: none;
      }

      .header-content {
        grid-template-columns: auto 1fr auto;
        gap: 1rem;
        padding: 0.75rem 1rem;
      }

      .header-center {
        justify-content: flex-start;
      }

      .main-content {
        padding: 1.5rem;
      }
    }

    @media (max-width: 768px) {
      .bitminds-badge {
        display: none;
      }

      .room-badge {
        padding: 0.4rem 0.75rem;
      }

      .user-badge {
        padding: 0.4rem 1rem;
      }

      .spotify-card {
        padding: 1.25rem;
      }
    }

    /* Custom Scrollbar */
    ::-webkit-scrollbar {
      width: 8px;
    }

    ::-webkit-scrollbar-track {
      background: rgba(255, 255, 255, 0.02);
    }

    ::-webkit-scrollbar-thumb {
      background: rgba(255, 255, 255, 0.1);
      border-radius: 4px;
    }

    ::-webkit-scrollbar-thumb:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    /* ============================================
       PLAYER SECTION
       ============================================ */
    .player-section {
      margin: 20px 0;
      width: 100%;
    }

    .player-card {
      background: linear-gradient(135deg, #0f0f0f 0%, #1a1a1a 100%);
      border: 1px solid #282828;
      border-radius: 12px;
      padding: 20px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
      display: grid;
      grid-template-columns: 140px 1fr;
      gap: 20px;
      align-items: center;
    }

    .player-album-container {
      display: flex;
      align-items: center;
      justify-content: center;
      height: 140px;
    }

    .player-card img {
      width: 140px;
      height: 140px;
      border-radius: 8px;
      object-fit: cover;
    }

    .player-content {
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex: 1;
    }

    .device-selector-wrapper {
      display: flex;
      justify-content: center;
      margin-bottom: 16px;
      width: 100%;
    }

    .device-selector {
      width: 100%;
      max-width: 380px;
      display: flex;
      justify-content: center;
    }

    .device-field {
      width: 100%;
    }

    .device-field ::ng-deep {
      .mdc-text-field--filled {
        background-color: rgba(255, 255, 255, 0.05) !important;
      }

      .mdc-text-field--filled.mdc-text-field--focused {
        background-color: rgba(255, 255, 255, 0.08) !important;
      }

      .mdc-text-field--filled:hover {
        background-color: rgba(255, 255, 255, 0.07) !important;
      }

      .mat-mdc-form-field-label {
        color: #b3b3b3 !important;
        font-size: 13px !important;
        font-weight: 500 !important;
      }

      .mdc-text-field--focused .mat-mdc-form-field-label {
        color: #1db954 !important;
      }

      .mat-mdc-select-value {
        color: #ffffff !important;
        font-weight: 500 !important;
      }

      .mat-mdc-select-arrow {
        color: #1db954 !important;
      }

      .mdc-text-field {
        border-radius: 10px !important;
      }

      .mdc-line-ripple::after {
        border-bottom-color: #1db954 !important;
      }
    }

    .device-option {
      display: flex !important;
      align-items: center !important;
      gap: 12px !important;
    }

    .device-icon {
      display: flex;
      align-items: center;
      color: #1db954;
      font-size: 18px;
    }

    .device-icon mat-icon {
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
    }

    .device-name {
      flex: 1;
      color: #ffffff !important;
      font-weight: 500 !important;
    }

    .device-status {
      color: #1db954 !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      margin-left: 8px;
    }

    /* Estilos del dropdown/panel del selector */
    ::ng-deep {
      /* Panel principal */
      .device-panel {
        background-color: #1a1a1a !important;
        margin-top: 8px !important;
        border-radius: 10px !important;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5) !important;
        border: 1px solid #282828 !important;
      }

      .device-panel .mat-mdc-option {
        color: #ffffff !important;
        padding: 12px 16px !important;
        height: auto !important;
      }

      .device-panel .mat-mdc-option:hover {
        background-color: rgba(255, 255, 255, 0.08) !important;
      }

      .device-panel .mat-mdc-option.mat-selected {
        background-color: rgba(29, 185, 84, 0.2) !important;
        color: #1db954 !important;
        font-weight: 600 !important;
      }

      .device-panel .mat-mdc-option.mat-selected:hover {
        background-color: rgba(29, 185, 84, 0.3) !important;
      }

      /* Asegurar que el texto sea visible */
      .device-panel .mat-mdc-option-text {
        color: #ffffff !important;
      }

      /* Icono dentro de las opciones */
      .device-panel .device-icon {
        color: #1db954 !important;
      }

      .device-panel .device-name {
        color: #ffffff !important;
      }

      .device-panel .device-status {
        color: #1db954 !important;
      }

      /* Fallback para otros dropdowns */
      .mat-mdc-select-panel {
        background-color: #1a1a1a !important;
      }

      .mat-mdc-option {
        background-color: #1a1a1a !important;
        color: #ffffff !important;
      }

      .mat-mdc-option:hover:not([aria-disabled="true"]) {
        background-color: rgba(255, 255, 255, 0.08) !important;
      }

      .mat-mdc-option.mat-selected {
        background-color: rgba(29, 185, 84, 0.2) !important;
        color: #1db954 !important;
      }

      .mat-mdc-option.mat-selected:hover {
        background-color: rgba(29, 185, 84, 0.3) !important;
      }
    }

    .player-track-info {
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .player-track-info .track-name {
      font-size: 18px;
      font-weight: 600;
      color: #ffffff;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .player-track-info .track-artists {
      font-size: 14px;
      color: #b3b3b3;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .player-track-info .track-album {
      font-size: 12px;
      color: #808080;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .player-progress {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 0;
    }

    .player-progress .time {
      font-size: 12px;
      color: #b3b3b3;
      min-width: 32px;
    }

    .player-progress .time:last-child {
      text-align: right;
    }

    .player-progress ::ng-deep .mat-mdc-progress-bar {
      height: 4px;
      border-radius: 2px;
      flex: 1;
      cursor: pointer;
    }

    .player-progress ::ng-deep .mdc-linear-progress__bar-inner {
      background-color: #1db954;
    }

    .player-progress ::ng-deep .mdc-linear-progress__buffer-bar {
      background-color: #282828;
    }

    .player-controls {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 24px;
    }

    .player-controls button {
      background: none;
      border: none;
      color: #b3b3b3;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      padding: 8px;
    }

    .player-controls button mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
    }

    .player-controls button:hover:not(:disabled) {
      color: #1db954;
      transform: scale(1.1);
    }

    .player-controls button:disabled {
      opacity: 0.3;
      cursor: not-allowed;
    }

    .player-controls button.play-button {
      background: #1db954;
      color: #000000;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      padding: 0;
    }

    .player-controls button.play-button mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }

    .player-controls button.play-button:hover:not(:disabled) {
      background: #1ed760;
      color: #000000;
      transform: scale(1.1);
    }
  `]
})
export class RoomComponent implements OnInit, OnDestroy {
  session: UserSession | null = null;
  roomId: string = '';
  isOwner: boolean = false;
  spotifyStatus: SpotifyAuthStatus | null = null;
  isLoadingSpotify: boolean = false;
  showSpotifyError: boolean = false;
  members: Member[] = [];
  isLoadingMembers: boolean = false;
  queueItems: QueueItem[] = [];
  isLoadingQueue: boolean = false;
  sortBy: 'position' | 'votes' = 'position';
  searchQuery: string = '';
  searchResults: SpotifySearchTrack[] = [];
  isSearching: boolean = false;
  hasSearched: boolean = false;

  // Propiedades del reproductor
  currentTrack: PlaybackCurrentResponse | null = null;
  isPlaying: boolean = false;
  isPaused: boolean = false;
  isLoadingPlayback: boolean = false;
  progressInterval: any = null;
  playbackPollingInterval: any = null;
  spotifyTokenRefreshInterval: any = null;
  spotifyAutoRefreshEnabled: boolean = false;
  progressPercentage: number = 0;
  availableDevices: any[] = [];
  selectedDeviceId: string | null = null;
  private pageVisibilityListener: (() => void) | null = null;
  private eventsSubscription: any = null;
  isRefreshingToken: boolean = false;

  constructor(
    private authService: AuthService,
    private eventsService: EventsService,
    private roomService: RoomService,
    private spotifyService: SpotifyService,
    private queueService: QueueService,
    private playbackService: PlaybackService,
    private router: Router,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.session = this.authService.getSession();

    if (!this.session) {
      this.router.navigate(['/']);
      return;
    }

    this.roomId = this.session.roomId;
    this.isOwner = this.authService.isOwner();

    // Iniciar polling de eventos
    this.eventsService.startPolling(this.roomId);

    // Escuchar cambios en la cola y recargarla automáticamente
    this.eventsSubscription = this.eventsService.events$.subscribe((events: any[]) => {
      if (events && events.length > 0) {
        // Buscar eventos de actualización de cola
        const queueEvents = events.filter((e: any) =>
          e.type === 'queue' ||
          e.type === 'queueUpdated' ||
          e.type === 'trackAdded' ||
          e.type === 'trackRemoved'
        );

        // Si hay eventos de cola, recargar
        if (queueEvents.length > 0) {
          console.log('Queue actualizada, recargando...', queueEvents);
          this.loadQueue();
          this.loadMembers(); // También actualizar miembros por si cambian votos
        }
      }
    });

    // Cargar información de la sala
    this.loadRoomInfo();

    // Cargar lista de miembros
    this.loadMembers();

    // Cargar cola de canciones
    this.loadQueue();

    // Cargar canción actual en reproducción
    this.loadCurrentTrack();

    // Cargar dispositivos disponibles
    this.loadAvailableDevices();

    // Cargar estado de Spotify si es owner
    if (this.isOwner) {
      this.loadSpotifyStatus();
    }

    // Iniciar polling automático de reproducción
    this.startPlaybackPolling();

    // Listener para gestionar polling cuando la pestaña pasa a background/foreground
    this.pageVisibilityListener = () => this.handlePageVisibilityChange();
    document.addEventListener('visibilitychange', this.pageVisibilityListener);
  }

  ngOnDestroy(): void {
    // Detener polling al salir
    this.eventsService.stopPollingEvents();
    // Limpiar intervalo de progreso
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
    // Detener polling de reproducción
    this.stopPlaybackPolling();
    // Limpiar timer de refresh de Spotify
    if (this.spotifyTokenRefreshInterval) {
      clearTimeout(this.spotifyTokenRefreshInterval);
    }
    // Remover listener de visibilidad
    if (this.pageVisibilityListener) {
      document.removeEventListener('visibilitychange', this.pageVisibilityListener);
    }
    // Limpiar suscripción de eventos
    if (this.eventsSubscription) {
      this.eventsSubscription.unsubscribe();
    }
  }

  loadRoomInfo(): void {
    if (!this.session) return;

    this.roomService.getRoomInfo(this.session.roomId).subscribe({
      next: (roomInfo) => {
        console.log('Room info loaded:', roomInfo);
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al cargar información de la sala', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  loadSpotifyStatus(): void {
    if (!this.session) return;

    this.spotifyService.getSpotifyStatus(this.session.roomId).subscribe({
      next: (status) => {
        this.spotifyStatus = status;
        console.log('Spotify status:', status);

        // Si está conectado, verificar si hay que configurar auto-refresh
        if (status.connected && status.expiresAt) {
          // Cargar preferencia de auto-refresh desde localStorage
          const autoRefreshKey = `spotify-auto-refresh-${this.session?.roomId}`;
          const savedPreference = localStorage.getItem(autoRefreshKey);

          // Si no hay preferencia guardada, preguntar al usuario
          if (savedPreference === null) {
            this.askForAutoRefresh();
          } else {
            // Usar preferencia guardada
            this.spotifyAutoRefreshEnabled = savedPreference === 'true';
            if (this.spotifyAutoRefreshEnabled) {
              this.setupSpotifyTokenRefresh(status.expiresAt);
            }
          }
        }
      },
      error: (error) => {
        console.error('Error loading Spotify status:', error);
      }
    });
  }

  /**
   * Pregunta al usuario si quiere renovación automática de token usando un Modal
   */
  private askForAutoRefresh(): void {
    const dialogRef = this.dialog.open(AutoRefreshDialogComponent, {
      width: '400px',
      panelClass: 'auto-refresh-dialog',
      disableClose: false
    });

    dialogRef.afterClosed().subscribe((result: boolean) => {
      if (result) {
        // Usuario aceptó auto-refresh
        this.spotifyAutoRefreshEnabled = true;
        const autoRefreshKey = `spotify-auto-refresh-${this.session?.roomId}`;
        localStorage.setItem(autoRefreshKey, 'true');

        if (this.spotifyStatus?.expiresAt) {
          this.setupSpotifyTokenRefresh(this.spotifyStatus.expiresAt);
        }

        this.snackBar.open('✓ Renovación automática habilitada', 'Cerrar', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
      } else {
        // Usuario rechazó auto-refresh
        this.spotifyAutoRefreshEnabled = false;
        const autoRefreshKey = `spotify-auto-refresh-${this.session?.roomId}`;
        localStorage.setItem(autoRefreshKey, 'false');

        this.snackBar.open('Deberás reconectar a Spotify cuando expire el token', 'Entendido', {
          duration: 4000
        });
      }
    });
  }

  /**
   * Toggle para activar/desactivar renovación automática del token
   */
  toggleAutoRefresh(): void {
    if (!this.session) return;

    const autoRefreshKey = `spotify-auto-refresh-${this.session.roomId}`;
    localStorage.setItem(autoRefreshKey, String(this.spotifyAutoRefreshEnabled));

    if (this.spotifyAutoRefreshEnabled) {
      // Activar auto-refresh
      if (this.spotifyStatus?.expiresAt) {
        this.setupSpotifyTokenRefresh(this.spotifyStatus.expiresAt);
      }
      this.snackBar.open('✓ Renovación automática activada', 'Cerrar', {
        duration: 2000,
        panelClass: ['success-snackbar']
      });
    } else {
      // Desactivar auto-refresh
      if (this.spotifyTokenRefreshInterval) {
        clearTimeout(this.spotifyTokenRefreshInterval);
        this.spotifyTokenRefreshInterval = null;
      }
      this.snackBar.open('Renovación automática desactivada', 'Entendido', {
        duration: 2000
      });
    }
  }

  /**
   * Configura timer para renovar token de Spotify 5 minutos antes de que expire
   */
  private setupSpotifyTokenRefresh(expiresAt: string): void {
    // Limpiar timer anterior si existe
    if (this.spotifyTokenRefreshInterval) {
      clearInterval(this.spotifyTokenRefreshInterval);
    }

    const expirationTime = new Date(expiresAt).getTime();
    const now = new Date().getTime();
    const timeUntilExpiry = expirationTime - now;

    // Refrescar 5 minutos (300000 ms) antes de que expire
    const refreshTime = timeUntilExpiry - 300000;

    if (refreshTime > 0) {
      console.log(`Token de Spotify se renovará en ${Math.floor(refreshTime / 1000 / 60)} minutos`);

      this.spotifyTokenRefreshInterval = setTimeout(() => {
        console.log('Renovando token de Spotify automáticamente...');
        this.refreshSpotifyToken();
      }, refreshTime);
    }
  }

  /**
   * Refresca el token de Spotify automáticamente
   */
  private refreshSpotifyToken(): void {
    if (!this.session || !this.isOwner) return;

    this.isRefreshingToken = true;

    this.spotifyService.refreshSpotifyToken(this.session.roomId, this.session.userId).subscribe({
      next: (response: SpotifyRefreshResponse) => {
        console.log('Token de Spotify renovado exitosamente', response);

        // Extraer el status de la respuesta
        const status = response.status;
        this.spotifyStatus = status;

        // Configurar siguiente refresh
        if (status.expiresAt) {
          this.setupSpotifyTokenRefresh(status.expiresAt);
        }

        this.snackBar.open('✓ Conexión de Spotify renovada automáticamente', 'Cerrar', {
          duration: 2000,
          panelClass: ['success-snackbar']
        });

        // Detener animación después de 2 segundos
        setTimeout(() => {
          this.isRefreshingToken = false;
        }, 2000);
      },
      error: (error) => {
        console.error('Error al renovar token de Spotify:', error);

        // Detener animación inmediatamente en error
        this.isRefreshingToken = false;

        // Verificar si el error es por un refresh_token inválido
        if (error.error?.message?.includes('invalid')) {
          // Token inválido - desconectar automáticamente
          this.spotifyStatus = { connected: false };
          this.spotifyAutoRefreshEnabled = false;

          const autoRefreshKey = `spotify-auto-refresh-${this.session?.roomId}`;
          localStorage.removeItem(autoRefreshKey);

          this.snackBar.open(
            'La conexión de Spotify expiró. Por favor reconecta.',
            'Reconectar',
            {
              duration: 6000,
              panelClass: ['error-snackbar']
            }
          );
        } else {
          // Otro tipo de error - mostrar notificación
          this.snackBar.open(
            'No se pudo renovar Spotify. Por favor reconecta manualmente.',
            'Reconectar',
            {
              duration: 8000,
              panelClass: ['error-snackbar']
            }
          );

          // Deshabilitar auto-refresh si falla
          this.spotifyAutoRefreshEnabled = false;
          const autoRefreshKey = `spotify-auto-refresh-${this.session?.roomId}`;
          localStorage.setItem(autoRefreshKey, 'false');
        }
      }
    });
  }

  connectSpotify(): void {
    if (!this.session || !this.isOwner) return;

    // Generar URL de autorización
    const authUrl = this.spotifyService.initiateSpotifyAuth(
      this.session.roomId,
      this.session.userId
    );

    // Redirigir toda la ventana al flujo de OAuth
    // El backend redirigirá de vuelta a /spotify-callback después de autorizar
    window.location.href = authUrl;
  }

  disconnectSpotify(): void {
    if (!this.session || !this.isOwner) return;

    this.isLoadingSpotify = true;

    this.spotifyService.disconnectSpotify(this.session.roomId, this.session.userId).subscribe({
      next: (response) => {
        this.isLoadingSpotify = false;
        this.spotifyStatus = { connected: false };
        this.spotifyAutoRefreshEnabled = false;

        // Limpiar timer de refresh
        if (this.spotifyTokenRefreshInterval) {
          clearTimeout(this.spotifyTokenRefreshInterval);
          this.spotifyTokenRefreshInterval = null;
        }

        // Limpiar preferencia guardada
        const autoRefreshKey = `spotify-auto-refresh-${this.session?.roomId}`;
        localStorage.removeItem(autoRefreshKey);

        this.snackBar.open(response.message || 'Spotify desconectado correctamente', 'Cerrar', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
      },
      error: (error) => {
        this.isLoadingSpotify = false;
        this.snackBar.open(error.message || 'Error al desconectar Spotify', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  loadMembers(): void {
    if (!this.session) return;

    this.isLoadingMembers = true;

    this.roomService.getMembers(this.session.roomId).subscribe({
      next: (response) => {
        this.members = response.members;
        this.isLoadingMembers = false;
        console.log('Members loaded:', this.members);
      },
      error: (error) => {
        this.isLoadingMembers = false;
        console.error('Error loading members:', error);
        this.snackBar.open(error.message || 'Error al cargar miembros', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  kickMember(member: Member): void {
    if (!this.session || !this.isOwner || member.role === 'owner') return;

    const confirmKick = confirm(`¿Estás seguro de expulsar a ${member.name}?`);
    if (!confirmKick) return;

    this.roomService.kickMember(this.session.roomId, member.id, this.session.userId).subscribe({
      next: (response) => {
        this.snackBar.open(`${member.name} ha sido expulsado de la sala`, 'Cerrar', {
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        // Recargar lista de miembros
        this.loadMembers();
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al expulsar miembro', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  loadQueue(): void {
    if (!this.session) return;

    this.isLoadingQueue = true;

    this.queueService.getQueue(this.session.roomId, this.sortBy).subscribe({
      next: (response) => {
        this.queueItems = response.items;
        this.isLoadingQueue = false;
        console.log('Queue loaded:', this.queueItems);
      },
      error: (error) => {
        this.isLoadingQueue = false;
        console.error('Error loading queue:', error);
        this.snackBar.open(error.message || 'Error al cargar la cola', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  voteSong(item: QueueItem, voteType: 'up' | 'down'): void {
    if (!this.session) return;

    this.queueService.voteSong(this.session.roomId, item.id, {
      userId: this.session.userId,
      voteType
    }).subscribe({
      next: (response) => {
        // Actualizar el item en la lista con los nuevos valores
        const index = this.queueItems.findIndex(q => q.id === item.id);
        if (index !== -1) {
          this.queueItems[index].vote_score = response.score;
          this.queueItems[index].upvotes = response.upvotes;
          this.queueItems[index].downvotes = response.downvotes;
        }
        this.snackBar.open('Voto registrado', 'Cerrar', {
          duration: 2000
        });
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al votar', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  moveQueueItem(item: QueueItem, direction: 'up' | 'down'): void {
    if (!this.session || !this.isOwner) return;

    this.queueService.moveQueueItem(this.session.roomId, item.id, {
      userId: this.session.userId,
      direction
    }).subscribe({
      next: (response) => {
        this.snackBar.open(`Canción movida a posición ${response.newPosition}`, 'Cerrar', {
          duration: 2000
        });
        // Recargar cola para reflejar el cambio
        this.loadQueue();
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al mover canción', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  removeFromQueue(item: QueueItem): void {
    if (!this.session || !this.isOwner) return;

    const confirmRemove = confirm(`¿Deseas eliminar "${item.track_name}" de la cola?`);
    if (!confirmRemove) return;

    this.queueService.removeFromQueue(this.session.roomId, item.id, this.session.userId).subscribe({
      next: (response) => {
        this.snackBar.open(response.message || 'Canción eliminada', 'Cerrar', {
          duration: 2000
        });
        this.loadQueue();
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al eliminar canción', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  markAsPlayed(item: QueueItem): void {
    if (!this.session || !this.isOwner) return;

    const session = this.session;
    this.isLoadingPlayback = true;

    // Primero verificar si hay dispositivos activos
    this.playbackService.getDevices(session.roomId).subscribe({
      next: (devicesResponse) => {
        if (!devicesResponse.activeDevice) {
          this.isLoadingPlayback = false;
          this.snackBar.open(
            'No hay dispositivo Spotify activo. Abre Spotify en tu teléfono, computadora o navegador.',
            'Cerrar',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
          return;
        }

        // Luego reproducir en Spotify
        this.playbackService.play(session.roomId, {
          userId: session.userId,
          deviceId: this.selectedDeviceId || undefined
        }).subscribe({
          next: (playResponse) => {
            // Marcar como reproducida en la BD
            this.queueService.markAsPlayed(session.roomId, item.id, {
              userId: session.userId
            }).subscribe({
              next: (response) => {
                this.isLoadingPlayback = false;
                this.snackBar.open('Canción reproduciéndose', 'Cerrar', {
                  duration: 2000
                });
                // Recargar cola y reproductor
                this.loadQueue();
                this.loadCurrentTrack();
              },
              error: (error) => {
                this.isLoadingPlayback = false;
                this.snackBar.open(error.message || 'Error al marcar canción', 'Cerrar', {
                  duration: 3000,
                  panelClass: ['error-snackbar']
                });
              }
            });
          },
          error: (error) => {
            this.isLoadingPlayback = false;
            this.snackBar.open(error.error?.error || 'Error al reproducir canción', 'Cerrar', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
          }
        });
      },
      error: (error) => {
        this.isLoadingPlayback = false;
        this.snackBar.open('Error al verificar dispositivos', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  loadAvailableDevices(): void {
    if (!this.session) return;

    this.playbackService.getDevices(this.session.roomId).subscribe({
      next: (devicesResponse) => {
        this.availableDevices = devicesResponse.devices;
        if (devicesResponse.activeDevice && !this.selectedDeviceId) {
          this.selectedDeviceId = devicesResponse.activeDevice.id;
        }
      },
      error: (error) => {
        console.error('Error loading devices:', error);
      }
    });
  }

  repeatSong(item: QueueItem): void {
    if (!this.session || !this.isOwner) return;

    this.queueService.repeatSong(this.session.roomId, item.id, {
      userId: this.session.userId
    }).subscribe({
      next: (response) => {
        this.snackBar.open(`"${item.track_name}" agregada nuevamente a la cola`, 'Cerrar', {
          duration: 2000
        });
        this.loadQueue();
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al repetir canción', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  searchSpotifyTracks(): void {
    if (!this.searchQuery.trim()) {
      this.snackBar.open('Ingresa un término de búsqueda', 'Cerrar', {
        duration: 2000
      });
      return;
    }

    this.isSearching = true;
    this.hasSearched = true;

    this.spotifyService.searchTracks(this.searchQuery, 20).subscribe({
      next: (response) => {
        this.searchResults = response.tracks;
        this.isSearching = false;
        console.log('Search results:', this.searchResults);
      },
      error: (error) => {
        this.isSearching = false;
        this.snackBar.open(error.message || 'Error al buscar canciones', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  addTrackToQueue(track: SpotifySearchTrack): void {
    if (!this.session) return;

    // Obtener detalles completos del track (incluyendo imagen del álbum)
    this.spotifyService.getTrackById(track.id).subscribe({
      next: (trackDetails) => {
        // Extraer URL de imagen del álbum
        const albumArt = trackDetails.album && typeof trackDetails.album !== 'string'
          ? trackDetails.album.images?.[0]?.url || track.albumArt
          : track.albumArt;

        // Extraer nombres de artistas
        const artistNames = Array.isArray(trackDetails.artists)
          ? trackDetails.artists.map(a => typeof a === 'string' ? a : a.name).join(', ')
          : track.artists;

        this.queueService.addToQueue(this.session!.roomId, {
          userId: this.session!.userId,
          trackId: track.id,
          trackName: track.name,
          trackArtists: artistNames,
          trackAlbum: track.album,
          trackDurationMs: track.duration_ms,
          trackAlbumArt: albumArt // Usar la imagen obtenida del servicio
        }).subscribe({
          next: (response) => {
            this.snackBar.open(`"${track.name}" agregada a la cola en posición ${response.position}`, 'Cerrar', {
              duration: 3000
            });
            // Recargar cola para mostrar la nueva canción
            this.loadQueue();
          },
          error: (error) => {
            this.snackBar.open(error.message || 'Error al agregar canción', 'Cerrar', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
          }
        });
      },
      error: (error) => {
        // Si falla obtener los detalles, usar los datos de búsqueda
        this.queueService.addToQueue(this.session!.roomId, {
          userId: this.session!.userId,
          trackId: track.id,
          trackName: track.name,
          trackArtists: track.artists,
          trackAlbum: track.album,
          trackDurationMs: track.duration_ms,
          trackAlbumArt: track.albumArt || '/assets/images/default-album.png'
        }).subscribe({
          next: (response) => {
            this.snackBar.open(`"${track.name}" agregada a la cola en posición ${response.position}`, 'Cerrar', {
              duration: 3000
            });
            this.loadQueue();
          },
          error: (error) => {
            this.snackBar.open(error.message || 'Error al agregar canción', 'Cerrar', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
          }
        });
      }
    });
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.hasSearched = false;
  }

  // =====================================================
  // REPRODUCTOR
  // =====================================================

  loadCurrentTrack(): void {
    if (!this.session) return;

    console.log('🔄 loadCurrentTrack() LLAMADO');

    this.playbackService.getCurrentTrack(this.session.roomId).subscribe({
      next: (response) => {
        console.log('🎵 Canción actual cargada:', {
          name: response.currentTrack?.name,
          progress: response.currentTrack?.progress_ms,
          duration: response.currentTrack?.duration_ms,
          playing: response.playing
        });

        this.currentTrack = response;
        this.isPlaying = response.playing;
        this.isPaused = !response.playing && response.currentTrack !== null;

        console.log('📊 Estado actualizado - isPlaying:', this.isPlaying, 'isPaused:', this.isPaused);

        // Iniciar actualización de progreso si está reproduciendo
        if (this.isPlaying) {
          // Reiniciar progress update para la nueva canción
          console.log('▶️ Iniciando progress update para:', response.currentTrack?.name);
          this.startProgressUpdate();
        } else {
          // Detener progress update si no está reproduciendo
          if (this.progressInterval) {
            clearInterval(this.progressInterval);
            this.progressInterval = null;
          }
        }
      },
      error: (error) => {
        console.error('❌ Error al cargar canción actual:', error);
        // Si la cola está vacía temporalmente (backend agregando recomendaciones),
        // no mostrar error. El siguiente polling cargará las recomendaciones.
      }
    });
  }

  /**
   * Inicia polling automático de reproducción cada 5 segundos
   * para mantener sincronización con Spotify (optimizado para no saturar)
   */
  startPlaybackPolling(): void {
    if (this.playbackPollingInterval) {
      clearInterval(this.playbackPollingInterval);
    }

    console.log('🔊 Iniciando playback polling (cada 5 segundos)');

    // Hacer un chequeo inicial inmediato
    this.loadCurrentTrack();

    // Luego polling cada 5 segundos (720 requests/hora)
    // Es un buen balance entre responsividad y eficiencia
    this.playbackPollingInterval = setInterval(() => {
      // Solo hacer polling si la página está visible
      if (!document.hidden && this.isPlaying) {
        console.log('📡 Polling playback status...');
        this.loadCurrentTrack();
      }
    }, 5000); // Polling cada 5 segundos (optimizado)
  }

  /**
   * Detiene el polling automático de reproducción
   */
  stopPlaybackPolling(): void {
    if (this.playbackPollingInterval) {
      clearInterval(this.playbackPollingInterval);
      this.playbackPollingInterval = null;
    }
  }

  /**
   * Maneja cambios de visibilidad de la página
   * Pausa polling cuando no es visible, lo reanuda cuando vuelve a ser visible
   */
  handlePageVisibilityChange(): void {
    if (document.hidden) {
      // Página ocultada - pausar polling para ahorrar recursos
      console.log('Página oculta, deteniendo polling de reproducción');
      this.stopPlaybackPolling();
    } else {
      // Página visible nuevamente - reanudar polling
      console.log('Página visible, sincroniando reproducción');
      this.loadCurrentTrack(); // Sincronizar inmediatamente
      this.startPlaybackPolling(); // Reanudar polling
    }
  }

  playTrack(): void {
    if (!this.session) return;

    const session = this.session;
    this.isLoadingPlayback = true;

    // Primero verificar si hay dispositivos activos
    this.playbackService.getDevices(session.roomId).subscribe({
      next: (devicesResponse) => {
        if (!devicesResponse.activeDevice) {
          this.isLoadingPlayback = false;
          this.snackBar.open(
            'No hay dispositivo Spotify activo. Abre Spotify en tu teléfono, computadora o navegador.',
            'Cerrar',
            { duration: 5000, panelClass: ['error-snackbar'] }
          );
          return;
        }

        // Luego reproducir
        this.playbackService.play(session.roomId, {
          userId: session.userId,
          deviceId: this.selectedDeviceId || undefined
        }).subscribe({
          next: (response) => {
            this.isLoadingPlayback = false;
            if (response.success) {
              this.snackBar.open('Reproducción iniciada', 'Cerrar', { duration: 2000 });
              this.loadCurrentTrack();
            }
          },
          error: (error) => {
            this.isLoadingPlayback = false;
            this.snackBar.open(error.error?.error || 'Error al iniciar reproducción', 'Cerrar', {
              duration: 3000,
              panelClass: ['error-snackbar']
            });
          }
        });
      },
      error: (error) => {
        this.isLoadingPlayback = false;
        this.snackBar.open('Error al verificar dispositivos', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  pauseTrack(): void {
    if (!this.session) return;

    this.isLoadingPlayback = true;
    this.playbackService.pause(this.session.roomId, { userId: this.session.userId }).subscribe({
      next: (response) => {
        this.isLoadingPlayback = false;
        if (response.success) {
          this.snackBar.open('Reproducción pausada', 'Cerrar', { duration: 2000 });
          this.isPaused = true;
          this.isPlaying = false;
          if (this.progressInterval) {
            clearInterval(this.progressInterval);
          }
        }
      },
      error: (error) => {
        this.isLoadingPlayback = false;
        this.snackBar.open(error.error?.error || 'Error al pausar', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  resumeTrack(): void {
    if (!this.session) return;

    this.isLoadingPlayback = true;
    this.playbackService.resume(this.session.roomId, { userId: this.session.userId }).subscribe({
      next: (response) => {
        this.isLoadingPlayback = false;
        if (response.success) {
          this.snackBar.open('Reproducción reanudada', 'Cerrar', { duration: 2000 });
          this.isPlaying = true;
          this.isPaused = false;
          this.startProgressUpdate();
        }
      },
      error: (error) => {
        this.isLoadingPlayback = false;
        this.snackBar.open(error.error?.error || 'Error al reanudar', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  /**
   * Avanza a la siguiente canción en la cola.
   *
   * FLUJO AUTOMÁTICO CON RECOMENDACIONES:
   * 1. Se llama automáticamente cuando se detecta fin de canción (progress >= 98% duración)
   * 2. Backend retorna siguiente canción pending, u SI NO HAY MÁS:
   *    - Agrega 5 canciones de recomendación del sistema automáticamente
   *    - Retorna la primera recomendación como siguiente
   * 3. Front recarga cola y canción actual (que puede ser user o recommendation)
   * 4. Si es recomendación, muestra "📻 Continuando con recomendaciones..."
   * 5. El ciclo continúa indefinidamente alternando entre canciones user y recommendations
   *
   * Frontend mantiene sincronización perfecta: cada vez que termina una canción,
   * llama a next → backend proporciona siguiente (o genera recomendaciones si se necesita)
   */
  nextTrack(): void {
    if (!this.session) {
      console.error('❌ No hay sesión disponible');
      return;
    }

    console.log('📞 nextTrack() LLAMADO - Pidiendo siguiente canción al backend');
    console.log('📦 Datos a enviar:', {
      roomId: this.session.roomId,
      userId: this.session.userId,
      isUserIdDefined: !!this.session.userId,
      isUserIdEmpty: this.session.userId === ''
    });

    // Validations BEFORE sending
    if (!this.session.roomId || typeof this.session.roomId !== 'string' || this.session.roomId.trim() === '') {
      console.error('❌ Invalid roomId:', this.session.roomId);
      return;
    }
    if (!this.session.userId || typeof this.session.userId !== 'string' || this.session.userId.trim() === '') {
      console.error('❌ Invalid userId:', this.session.userId);
      return;
    }

    // No mostrar loading para cambios automáticos entre canciones
    // Solo mostrar para cambios manuales del usuario
    const showUI = this.currentTrack?.currentTrack !== null; // Ya hay una canción reproduciéndose

    if (showUI) {
      this.isLoadingPlayback = true;
    }

    const requestBody = { userId: this.session.userId };
    console.log('📤 Body del request:', JSON.stringify(requestBody));
    console.log('📍 Endpoint:', `/rooms/${this.session.roomId}/playback/next`);
    console.log('📋 Request validation:', {
      bodyKeysCount: Object.keys(requestBody).length,
      bodyKeys: Object.keys(requestBody),
      userIdLength: requestBody.userId.length,
      userIdStartsWith: requestBody.userId.substring(0, 10) + '...'
    });

    this.playbackService.next(this.session.roomId, requestBody).subscribe({
      next: (response) => {
        this.isLoadingPlayback = false;

        console.log('✅ Backend respondió next():', response);

        if (response.success) {
          // El backend ahora agrega 5 recomendaciones si no hay más canciones pending
          // Cargar inmediatamente la siguiente (que puede ser una recomendación)
          this.loadCurrentTrack();
          this.loadQueue();

          // Solo mostrar snackbar si fue un cambio manual (no automático)
          if (showUI && this.currentTrack?.currentTrack?.source === 'recommendation') {
            this.snackBar.open('📻 Continuando con recomendaciones...', 'Cerrar', { duration: 2000 });
          } else if (showUI) {
            this.snackBar.open('Siguiente canción', 'Cerrar', { duration: 1500 });
          }
        } else {
          console.warn('Backend retornó success: false en next()');
        }
      },
      error: (error) => {
        this.isLoadingPlayback = false;
        console.error('❌ Error en nextTrack:', error);
        console.error('❌ Error details:', {
          status: error.status,
          statusText: error.statusText,
          url: error.url,
          body: error.error,
          message: error.message,
          name: error.name
        });
        console.error('❌ Error object keys:', Object.keys(error));
        console.error('❌ Error.error type:', typeof error.error, 'value:', error.error);
        if (error.error && typeof error.error === 'object') {
          console.error('❌ Error.error full object:', JSON.stringify(error.error));
        }
        // Para que no sea disruptivo cuando se agotan canciones user y se agregan recomendaciones
      }
    });
  }

  seekTrack(positionMs: number): void {
    if (!this.session) return;

    this.playbackService.seek(this.session.roomId, { userId: this.session.userId, positionMs }).subscribe({
      next: (response) => {
        if (response.success && this.currentTrack?.currentTrack) {
          this.currentTrack.currentTrack.progress_ms = positionMs;
          this.updateProgressPercentage();
        }
      },
      error: (error) => {
        console.error('Error al cambiar posición:', error);
      }
    });
  }

  startProgressUpdate(): void {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }

    if (!this.isPlaying || !this.currentTrack?.currentTrack) {
      console.warn('Progress update: no se inicia - isPlaying:', this.isPlaying, 'currentTrack:', !!this.currentTrack?.currentTrack);
      return;
    }

    console.log('🎵 Iniciando progress update - Canción:', this.currentTrack.currentTrack.name);

    // Actualizar cada 500ms si está reproduciendo
    this.progressInterval = setInterval(() => {
      if (this.isPlaying && this.currentTrack?.currentTrack) {
        this.currentTrack.currentTrack.progress_ms += 500;
        this.updateProgressPercentage();

        // Si llegó al final (o muy cerca), cambiar a siguiente
        // Usar >= 0.98 * duration para detectar cerca del final (~50ms de buffer)
        const threshold = this.currentTrack.currentTrack.duration_ms * 0.98;
        const progress = this.currentTrack.currentTrack.progress_ms;

        if (progress >= threshold) {
          console.log('⏰ FIN DE CANCIÓN DETECTADO:', {
            progress: progress,
            threshold: threshold,
            duration: this.currentTrack.currentTrack.duration_ms,
            percentage: ((progress / this.currentTrack.currentTrack.duration_ms) * 100).toFixed(1) + '%'
          });

          // Detener este intervalo para evitar múltiples llamadas a nextTrack
          clearInterval(this.progressInterval);
          this.progressInterval = null;

          // Llamar a siguiente
          this.nextTrack();
        }
      }
    }, 500);
  }

  updateProgressPercentage(): void {
    if (this.currentTrack?.currentTrack) {
      const duration = this.currentTrack.currentTrack.duration_ms || 1;
      this.progressPercentage = (this.currentTrack.currentTrack.progress_ms / duration) * 100;
    }
  }

  formatTime(milliseconds: number): string {
    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }

  previousTrack(): void {
    // Volver al inicio de la canción actual o a la anterior
    if (this.currentTrack?.currentTrack && this.currentTrack.currentTrack.progress_ms > 3000) {
      // Si lleva más de 3 segundos, volver al inicio de la canción actual
      this.seekTrack(0);
    } else {
      // En caso contrario, ir a la anterior (replica de nextTrack)
      this.snackBar.open('No hay canción anterior disponible', 'Cerrar', {
        duration: 2000
      });
    }
  }

  onProgressClick(event: MouseEvent): void {
    if (!this.currentTrack?.currentTrack) return;

    const progressBar = event.currentTarget as HTMLElement;
    const rect = progressBar.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const percentage = clickX / rect.width;
    const newPosition = Math.floor(percentage * this.currentTrack.currentTrack.duration_ms);

    this.seekTrack(newPosition);
  }

  isLastPendingItem(item: QueueItem): boolean {
    const pendingItems = this.queueItems.filter(q => q.status === 'pending');
    return item.position === pendingItems.length;
  }

  leaveRoom(): void {
    if (!this.session) return;

    if (this.isOwner) {
      // El owner simplemente sale
      this.authService.clearSession();
      this.snackBar.open('Has salido de la sala', 'Cerrar', {
        duration: 3000
      });
      this.router.navigate(['/']);
    } else {
      // Los guests deben llamar al endpoint de leave
      this.roomService.leaveRoom(this.session.roomId, this.session.userId).subscribe({
        next: () => {
          this.authService.clearSession();
          this.snackBar.open('Has salido de la sala', 'Cerrar', {
            duration: 3000
          });
          this.router.navigate(['/']);
        },
        error: (error) => {
          this.authService.clearSession();
          this.router.navigate(['/']);
        }
      });
    }
  }
}
