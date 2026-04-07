import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { AuthService, UserSession } from '../../core/services/auth.service';

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule
  ],
  template: `
    <div class="landing-container">
      <div class="landing-content">
        <div class="header">
          <mat-icon class="logo-icon">queue_music</mat-icon>
          <h1>Spotify Collaborative Queue</h1>
          <p class="subtitle">Crea colas de reproducción colaborativas con tus amigos</p>
        </div>

        <div class="actions">
          <!-- Rejoin card (si hay sesión activa) -->
          <mat-card class="action-card rejoin-card" *ngIf="activeSession">
            <mat-card-content>
              <mat-icon class="card-icon">login</mat-icon>
              <h2>Volver a la Sala</h2>
              <p>¡Bienvenido de vuelta! Estabas en la sala <strong>{{ activeSession.roomId }}</strong></p>
              <p class="session-info">Rol: <span class="role-badge" [class.owner]="activeSession.role === 'owner'">{{ activeSession.role === 'owner' ? 'Propietario' : 'Invitado' }}</span></p>
              <button mat-raised-button color="primary" (click)="rejoinRoom()" class="action-btn">
                Volver a la Sala
              </button>
              <button mat-stroked-button (click)="clearSession()" class="clear-btn">
                Salir de Sesión
              </button>
            </mat-card-content>
          </mat-card>

          <mat-card class="action-card">
            <mat-card-content>
              <mat-icon class="card-icon">add_circle</mat-icon>
              <h2>Crear Sala</h2>
              <p>Crea una nueva sala y comparte el código con tus amigos</p>
              <button mat-raised-button color="primary" routerLink="/create-room" class="action-btn">
                Crear Sala
              </button>
            </mat-card-content>
          </mat-card>

          <mat-card class="action-card">
            <mat-card-content>
              <mat-icon class="card-icon">login</mat-icon>
              <h2>Unirse a Sala</h2>
              <p>Únete a una sala existente usando el código compartido</p>
              <button mat-raised-button color="accent" routerLink="/join-room" class="action-btn">
                Unirse
              </button>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="features">
          <h3>Características</h3>
          <div class="feature-list">
            <div class="feature-item">
              <mat-icon>music_note</mat-icon>
              <span>Busca y agrega canciones de Spotify</span>
            </div>
            <div class="feature-item">
              <mat-icon>how_to_vote</mat-icon>
              <span>Vota por tus canciones favoritas</span>
            </div>
            <div class="feature-item">
              <mat-icon>people</mat-icon>
              <span>Cola colaborativa en tiempo real</span>
            </div>
            <div class="feature-item">
              <mat-icon>settings</mat-icon>
              <span>Controles anti-spam configurables</span>
            </div>
          </div>
        </div>

        <!-- Bitminds Footer -->
        <div class="bitminds-footer">
          <img src="/assets/images/icono_bitminds.png" alt="Bitminds" class="bitminds-logo" />
          <span class="bitminds-text">BITMINDS</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .landing-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #191414 0%, #1db954 100%);
      padding: 2rem;
    }

    .landing-content {
      max-width: 900px;
      width: 100%;
      text-align: center;
    }

    .header {
      margin-bottom: 3rem;
      color: white;
    }

    .logo-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 1rem;
    }

    h1 {
      font-size: 3rem;
      margin: 0 0 1rem 0;
      font-weight: 700;
    }

    .subtitle {
      font-size: 1.2rem;
      opacity: 0.9;
      margin: 0;
    }

    .actions {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 2rem;
      margin-bottom: 3rem;
    }

    .action-card {
      background: rgba(255, 255, 255, 0.95);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
    }

    .action-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 24px rgba(0, 0, 0, 0.2);
    }

    .action-card.rejoin-card {
      grid-column: 1 / -1;
      background: rgba(255, 255, 255, 0.98);
      border: 2px solid #1db954;
      box-shadow: 0 0 20px rgba(29, 185, 84, 0.3);
    }

    .action-card.rejoin-card:hover {
      border-color: #1db954;
      box-shadow: 0 0 30px rgba(29, 185, 84, 0.5);
    }

    .action-card.rejoin-card h2 {
      color: #1db954;
    }

    .action-card.rejoin-card .card-icon {
      color: #1db954;
    }

    .session-info {
      font-size: 0.9rem;
      color: #666;
      margin: 0.5rem 0;
    }

    .role-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-weight: 600;
      font-size: 0.85rem;
      background: rgba(100, 100, 100, 0.2);
      color: #333;
    }

    .role-badge.owner {
      background: rgba(29, 185, 84, 0.2);
      color: #1db954;
    }

    .clear-btn {
      margin-top: 0.5rem;
      width: 100%;
      color: #999 !important;
    }

    .action-card.rejoin-card .action-btn {
      background: linear-gradient(135deg, #191414 0%, #1db954 100%) !important;
      color: white !important;
      font-weight: 600;
    }

    .action-card.rejoin-card .action-btn:hover {
      opacity: 0.9;
    }

    .action-card mat-card-content {
      padding: 2rem;
    }

    .card-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: #1db954;
      margin-bottom: 1rem;
    }

    .action-card h2 {
      margin: 0 0 0.5rem 0;
      font-size: 1.5rem;
      color: #191414;
    }

    .action-card p {
      margin: 0 0 1.5rem 0;
      color: #666;
    }

    .action-btn {
      width: 100%;
      padding: 0.75rem 2rem;
      font-size: 1rem;
      font-weight: 600;
    }

    .features {
      background: rgba(255, 255, 255, 0.1);
      backdrop-filter: blur(10px);
      border-radius: 16px;
      padding: 2rem;
      color: white;
    }

    .features h3 {
      margin: 0 0 1.5rem 0;
      font-size: 1.5rem;
    }

    .feature-list {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }

    .feature-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.75rem;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 8px;
    }

    .feature-item mat-icon {
      color: #1db954;
    }

    .bitminds-footer {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 3rem;
      padding: 1rem;
      opacity: 0.6;
      transition: opacity 0.3s ease;
    }

    .bitminds-footer:hover {
      opacity: 1;
    }

    .bitminds-logo {
      width: 24px;
      height: 24px;
      object-fit: contain;
    }

    .bitminds-text {
      color: white;
      font-size: 0.875rem;
      font-weight: 500;
      letter-spacing: 1px;
    }

    @media (max-width: 768px) {
      h1 {
        font-size: 2rem;
      }

      .actions {
        grid-template-columns: 1fr;
      }

      .feature-list {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class LandingComponent implements OnInit {
  activeSession: UserSession | null = null;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Obtener la sesión activa si existe
    this.activeSession = this.authService.getSession();
  }

  /**
   * Rejoin a una sala existente sin necesidad de ingresar el código
   */
  rejoinRoom(): void {
    if (this.activeSession) {
      this.router.navigate(['/room']);
    }
  }

  /**
   * Limpiar la sesión actual
   */
  clearSession(): void {
    this.authService.clearSession();
    this.activeSession = null;
  }
}
