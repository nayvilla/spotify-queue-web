import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { AuthService, UserSession } from '../../core/services/auth.service';
import { EventsService } from '../../core/services/events.service';
import { RoomService } from '../../core/services/room.service';

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatSidenavModule,
    MatSnackBarModule
  ],
  template: `
    <div class="room-container">
      <!-- Header -->
      <mat-toolbar color="primary" class="room-toolbar">
        <span class="room-title">
          <mat-icon>queue_music</mat-icon>
          Sala: {{ roomId }}
        </span>

        <span class="spacer"></span>

        <span class="user-info">
          <mat-icon>{{ isOwner ? 'star' : 'person' }}</mat-icon>
          {{ session?.userName }} ({{ isOwner ? 'Owner' : 'Guest' }})
        </span>

        <!-- Bitminds Branding -->
        <div class="bitminds-branding">
          <img src="/assets/images/icono_bitminds.png" alt="Bitminds" class="bitminds-logo" />
          <span class="bitminds-text">BITMINDS</span>
        </div>

        <button mat-icon-button (click)="leaveRoom()">
          <mat-icon>exit_to_app</mat-icon>
        </button>
      </mat-toolbar>

      <!-- Contenido Principal -->
      <div class="room-content">
        <mat-sidenav-container class="sidenav-container">
          <!-- Panel izquierdo: Miembros -->
          <mat-sidenav mode="side" opened class="members-sidenav">
            <div class="section-header">
              <h2>Miembros</h2>
            </div>
            <p class="placeholder">Lista de miembros (próximamente)</p>
          </mat-sidenav>

          <!-- Contenido central -->
          <mat-sidenav-content>
            <div class="main-content">
              <!-- Cola de canciones -->
              <div class="queue-section">
                <div class="section-header">
                  <h2>Cola de Canciones</h2>
                </div>
                <p class="placeholder">Cola de canciones (próximamente)</p>
              </div>
            </div>
          </mat-sidenav-content>

          <!-- Panel derecho: Búsqueda -->
          <mat-sidenav mode="side" opened position="end" class="search-sidenav">
            <div class="section-header">
              <h2>Buscar Canciones</h2>
            </div>
            <p class="placeholder">Búsqueda de Spotify (próximamente)</p>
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
      background-color: #191414;
    }

    .room-toolbar {
      z-index: 1000;
    }

    .room-title {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: 600;
    }

    .spacer {
      flex: 1 1 auto;
    }

    .user-info {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-right: 1rem;
    }

    .bitminds-branding {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      margin-left: 1rem;
      padding: 0.25rem 0.75rem;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      opacity: 0.7;
      transition: opacity 0.3s ease;
    }

    .bitminds-branding:hover {
      opacity: 1;
    }

    .bitminds-logo {
      width: 18px;
      height: 18px;
      object-fit: contain;
    }

    .bitminds-text {
      color: white;
      font-size: 0.7rem;
      font-weight: 500;
      letter-spacing: 0.5px;
    }

    .room-content {
      flex: 1;
      overflow: hidden;
    }

    .sidenav-container {
      height: 100%;
      background-color: #121212;
    }

    .members-sidenav {
      width: 250px;
      background-color: #282828;
      padding: 1rem;
    }

    .search-sidenav {
      width: 350px;
      background-color: #282828;
      padding: 1rem;
    }

    .main-content {
      padding: 1.5rem;
      height: 100%;
      overflow-y: auto;
    }

    .section-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 1rem;
      padding-bottom: 0.5rem;
      border-bottom: 2px solid #1db954;
    }

    .section-header h2 {
      margin: 0;
      color: white;
      font-size: 1.25rem;
    }

    .queue-section {
      background-color: #1e1e1e;
      border-radius: 8px;
      padding: 1.5rem;
      min-height: 400px;
    }

    .placeholder {
      color: #b3b3b3;
      text-align: center;
      padding: 2rem;
      font-style: italic;
    }

    @media (max-width: 1024px) {
      .members-sidenav,
      .search-sidenav {
        display: none;
      }
    }
  `]
})
export class RoomComponent implements OnInit, OnDestroy {
  session: UserSession | null = null;
  roomId: string = '';
  isOwner: boolean = false;

  constructor(
    private authService: AuthService,
    private eventsService: EventsService,
    private roomService: RoomService,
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
