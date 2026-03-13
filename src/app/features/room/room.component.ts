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
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { AuthService, UserSession } from '../../core/services/auth.service';
import { EventsService } from '../../core/services/events.service';
import { RoomService } from '../../core/services/room.service';
import { SpotifyService } from '../../core/services/spotify.service';
import { QueueService } from '../../core/services/queue.service';
import { SpotifyAuthStatus, SpotifySearchTrack } from '../../core/models/spotify-track.model';
import { Member } from '../../core/models/room.model';
import { QueueItem } from '../../core/models/queue-item.model';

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
    MatTooltipModule,
    MatInputModule,
    MatFormFieldModule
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
                        <span class="added-by">Agregada por {{ item.added_by_name }}</span>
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
      width: 32px;
      height: 32px;
      color: rgba(255, 255, 255, 0.4);
      transition: all 0.3s ease;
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
      width: 32px;
      height: 32px;
      color: rgba(255, 255, 255, 0.5);
      transition: all 0.3s ease;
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
      width: 40px;
      height: 40px;
      color: #1db954;
      transition: all 0.3s ease;
    }

    .add-button:hover {
      background: rgba(29, 185, 84, 0.15);
      transform: scale(1.1);
    }

    .add-button mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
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

  constructor(
    private authService: AuthService,
    private eventsService: EventsService,
    private roomService: RoomService,
    private spotifyService: SpotifyService,
    private queueService: QueueService,
    private router: Router,
    private snackBar: MatSnackBar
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

    // Cargar información de la sala
    this.loadRoomInfo();

    // Cargar lista de miembros
    this.loadMembers();

    // Cargar cola de canciones
    this.loadQueue();

    // Cargar estado de Spotify si es owner
    if (this.isOwner) {
      this.loadSpotifyStatus();
    }
  }

  ngOnDestroy(): void {
    // Detener polling al salir
    this.eventsService.stopPollingEvents();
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
      },
      error: (error) => {
        console.error('Error loading Spotify status:', error);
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

    this.queueService.markAsPlayed(this.session.roomId, item.id, {
      userId: this.session.userId
    }).subscribe({
      next: (response) => {
        this.snackBar.open(response.message || 'Canción marcada como reproducida', 'Cerrar', {
          duration: 2000
        });
        this.loadQueue();
      },
      error: (error) => {
        this.snackBar.open(error.message || 'Error al marcar canción', 'Cerrar', {
          duration: 3000,
          panelClass: ['error-snackbar']
        });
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

    this.queueService.addToQueue(this.session.roomId, {
      userId: this.session.userId,
      trackId: track.id,
      trackName: track.name,
      trackArtists: track.artists,
      trackAlbum: track.album,
      trackDurationMs: track.duration_ms,
      trackAlbumArt: track.albumArt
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
  }

  clearSearch(): void {
    this.searchQuery = '';
    this.searchResults = [];
    this.hasSearched = false;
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
