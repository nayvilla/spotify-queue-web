import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatIconModule } from '@angular/material/icon';
import { RoomService } from '../../core/services/room.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-create-room',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatIconModule
  ],
  template: `
    <div class="create-room-container">
      <mat-card class="create-room-card">
        <mat-card-header>
          <button mat-icon-button (click)="goBack()" class="back-button">
            <mat-icon>arrow_back</mat-icon>
          </button>
          <mat-card-title>Crear Nueva Sala</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="createRoomForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Tu Nombre</mat-label>
              <input
                matInput
                formControlName="ownerName"
                placeholder="Ingresa tu nombre"
                [disabled]="isLoading"
              />
              <mat-icon matPrefix>person</mat-icon>
              <mat-error *ngIf="createRoomForm.get('ownerName')?.hasError('required')">
                El nombre es requerido
              </mat-error>
              <mat-error *ngIf="createRoomForm.get('ownerName')?.hasError('minlength')">
                El nombre debe tener al menos 2 caracteres
              </mat-error>
            </mat-form-field>

            <div class="info-box">
              <mat-icon>info</mat-icon>
              <div>
                <p><strong>Como propietario podrás:</strong></p>
                <ul>
                  <li>Conectar tu cuenta de Spotify</li>
                  <li>Reordenar y eliminar canciones</li>
                  <li>Expulsar miembros</li>
                  <li>Configurar reglas anti-spam</li>
                </ul>
              </div>
            </div>

            <button
              mat-raised-button
              color="primary"
              type="submit"
              [disabled]="createRoomForm.invalid || isLoading"
              class="submit-button"
            >
              <mat-spinner *ngIf="isLoading" diameter="20" class="button-spinner"></mat-spinner>
              <span *ngIf="!isLoading">Crear Sala</span>
            </button>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Modal de código de sala -->
      <div class="room-code-modal" *ngIf="roomCode">
        <mat-card class="room-code-card">
          <mat-card-content>
            <mat-icon class="success-icon">check_circle</mat-icon>
            <h2>¡Sala creada exitosamente!</h2>
            <p>Comparte este código con tus amigos:</p>
            <div class="room-code-container">
              <div class="room-code">{{ roomCode }}</div>
              <button mat-icon-button class="copy-button" (click)="copyToClipboard()" [title]="copyButtonText">
                <mat-icon>{{ copyButtonIcon }}</mat-icon>
              </button>
            </div>
            <button mat-raised-button color="primary" (click)="enterRoom()">
              Entrar a la Sala
            </button>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Bitminds Footer -->
      <div class="bitminds-footer">
        <img src="/assets/images/icono_bitminds.png" alt="Bitminds" class="bitminds-logo" />
        <span class="bitminds-text">BITMINDS</span>
      </div>
    </div>
  `,
  styles: [`
    .create-room-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #191414 0%, #1db954 100%);
      padding: 2rem;
    }

    .create-room-card {
      max-width: 500px;
      width: 100%;
      background-color: #ffffff;
      color: #191414;
    }

    mat-card-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .back-button {
      margin-right: 0.5rem;
      color: #191414;
    }

    mat-card-title {
      font-size: 1.5rem;
      margin: 0;
      color: #191414;
    }

    mat-card-content {
      color: #191414;
    }

    .full-width {
      width: 100%;
      margin-bottom: 1rem;
    }

    .info-box {
      display: flex;
      gap: 1rem;
      padding: 1rem;
      background: #f5f5f5;
      border-radius: 8px;
      margin-bottom: 1.5rem;
      color: #191414;
    }

    .info-box mat-icon {
      color: #1db954;
    }

    .info-box p {
      margin: 0 0 0.5rem 0;
      color: #191414;
    }

    .info-box ul {
      margin: 0;
      padding-left: 1.5rem;
      color: #191414;
    }

    .info-box li {
      color: #191414;
    }

    .submit-button {
      width: 100%;
      padding: 0.75rem;
      font-size: 1rem;
      font-weight: 600;
    }

    .button-spinner {
      display: inline-block;
      margin: 0 auto;
    }

    /* Modal de código de sala */
    .room-code-modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      padding: 2rem;
    }

    .room-code-card {
      max-width: 400px;
      width: 100%;
      text-align: center;
      background-color: #ffffff;
      color: #191414;
    }

    .room-code-card h2 {
      color: #191414;
    }

    .room-code-card p {
      color: #191414;
    }

    .success-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #1db954;
      margin-bottom: 1rem;
    }

    .room-code-container {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 1.5rem 0;
    }

    .room-code {
      flex: 1;
      font-size: 1.5rem;
      font-weight: 700;
      color: #1db954;
      background: #f5f5f5;
      padding: 1rem;
      border-radius: 8px;
      letter-spacing: 0.1em;
      word-break: break-all;
      word-wrap: break-word;
      overflow-wrap: break-word;
      max-height: 120px;
      overflow-y: auto;
      text-align: center;
    }

    .copy-button {
      color: #1db954;
      flex-shrink: 0;
      align-self: flex-start;
      margin-top: 0.5rem;
    }

    .copy-button:hover {
      background-color: rgba(29, 185, 84, 0.1);
    }

    .bitminds-footer {
      position: fixed;
      bottom: 1rem;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      opacity: 0.5;
      transition: opacity 0.3s ease;
    }

    .bitminds-footer:hover {
      opacity: 0.9;
    }

    .bitminds-logo {
      width: 20px;
      height: 20px;
      object-fit: contain;
    }

    .bitminds-text {
      color: white;
      font-size: 0.75rem;
      font-weight: 500;
      letter-spacing: 1px;
    }

    @media (max-width: 768px) {
      .create-room-container {
        padding: 1rem;
      }

      .room-code-container {
        flex-direction: column;
        gap: 0.5rem;
      }

      .room-code {
        font-size: 1.2rem;
        width: 100%;
      }

      .copy-button {
        align-self: center;
        width: 100%;
      }
    }
  `]
})
export class CreateRoomComponent {
  createRoomForm: FormGroup;
  isLoading = false;
  roomCode: string | null = null;
  copyButtonIcon = 'content_copy';
  copyButtonText = 'Copiar código';

  constructor(
    private fb: FormBuilder,
    private roomService: RoomService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.createRoomForm = this.fb.group({
      ownerName: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  onSubmit(): void {
    if (this.createRoomForm.invalid) return;

    this.isLoading = true;
    const ownerName = this.createRoomForm.value.ownerName;

    this.roomService.createRoom(ownerName).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.roomCode = response.roomId;

        // Guardar sesión
        this.authService.setSession({
          roomId: response.roomId,
          userId: response.ownerId,
          userName: ownerName,
          role: 'owner'
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.snackBar.open(error.message || 'Error al crear la sala', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  enterRoom(): void {
    this.router.navigate(['/room']);
  }

  goBack(): void {
    this.router.navigate(['/']);
  }

  copyToClipboard(): void {
    if (!this.roomCode) return;

    navigator.clipboard.writeText(this.roomCode).then(() => {
      // Cambiar ícono a check_circle temporal
      this.copyButtonIcon = 'check_circle';
      this.copyButtonText = '¡Copiado!';

      // Restaurar ícono original después de 2 segundos
      setTimeout(() => {
        this.copyButtonIcon = 'content_copy';
        this.copyButtonText = 'Copiar código';
      }, 2000);
    }).catch(() => {
      this.snackBar.open('Error al copiar el código', 'Cerrar', {
        duration: 3000,
        panelClass: ['error-snackbar']
      });
    });
  }
}
