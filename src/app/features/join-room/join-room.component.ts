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
  selector: 'app-join-room',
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
    <div class="join-room-container">
      <mat-card class="join-room-card">
        <mat-card-header>
          <button mat-icon-button (click)="goBack()" class="back-button">
            <mat-icon>arrow_back</mat-icon>
          </button>
          <mat-card-title>Unirse a Sala</mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <form [formGroup]="joinRoomForm" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Código de Sala</mat-label>
              <input
                matInput
                formControlName="roomId"
                placeholder="Ingresa el código"
                [disabled]="isLoading"
              />
              <mat-icon matPrefix>vpn_key</mat-icon>
              <mat-error *ngIf="joinRoomForm.get('roomId')?.hasError('required')">
                El código es requerido
              </mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Tu Nombre</mat-label>
              <input
                matInput
                formControlName="userName"
                placeholder="Ingresa tu nombre"
                [disabled]="isLoading"
              />
              <mat-icon matPrefix>person</mat-icon>
              <mat-error *ngIf="joinRoomForm.get('userName')?.hasError('required')">
                El nombre es requerido
              </mat-error>
              <mat-error *ngIf="joinRoomForm.get('userName')?.hasError('minlength')">
                El nombre debe tener al menos 2 caracteres
              </mat-error>
            </mat-form-field>

            <div class="info-box">
              <mat-icon>info</mat-icon>
              <div>
                <p><strong>Como invitado podrás:</strong></p>
                <ul>
                  <li>Buscar y agregar canciones</li>
                  <li>Votar por las canciones</li>
                  <li>Ver la cola en tiempo real</li>
                </ul>
              </div>
            </div>

            <button
              mat-raised-button
              color="accent"
              type="submit"
              [disabled]="joinRoomForm.invalid || isLoading"
              class="submit-button"
            >
              <mat-spinner *ngIf="isLoading" diameter="20" class="button-spinner"></mat-spinner>
              <span *ngIf="!isLoading">Unirse</span>
            </button>
          </form>
        </mat-card-content>
      </mat-card>

      <!-- Bitminds Footer -->
      <div class="bitminds-footer">
        <img src="/assets/images/icono_bitminds.png" alt="Bitminds" class="bitminds-logo" />
        <span class="bitminds-text">BITMINDS</span>
      </div>
    </div>
  `,
  styles: [`
    .join-room-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #191414 0%, #1db954 100%);
      padding: 2rem;
    }

    .join-room-card {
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
      .join-room-container {
        padding: 1rem;
      }
    }
  `]
})
export class JoinRoomComponent {
  joinRoomForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private roomService: RoomService,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.joinRoomForm = this.fb.group({
      roomId: ['', [Validators.required]],
      userName: ['', [Validators.required, Validators.minLength(2)]]
    });
  }

  onSubmit(): void {
    if (this.joinRoomForm.invalid) return;

    this.isLoading = true;
    const { roomId, userName } = this.joinRoomForm.value;

    this.roomService.joinRoom(roomId, userName).subscribe({
      next: (response) => {
        // Obtener información de la sala para verificar si el usuario es el dueño
        this.roomService.getRoomInfo(roomId).subscribe({
          next: (roomInfo) => {
            this.isLoading = false;

            // Determinar el rol: si el userId coincide con owner_id, es dueño
            const role = roomInfo.room.owner_id === response.userId ? 'owner' : 'guest';

            // Guardar sesión con el rol correcto
            this.authService.setSession({
              roomId: roomId,
              userId: response.userId,
              userName: userName,
              role: role
            });

            // Mensaje personalizado según el rol
            const roleMessage = role === 'owner' ? '¡Bienvenido de vuelta!' : '¡Te has unido a la sala exitosamente!';
            this.snackBar.open(roleMessage, 'Cerrar', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });

            // Redirigir a la sala
            this.router.navigate(['/room']);
          },
          error: (error) => {
            this.isLoading = false;
            console.error('Error al obtener información de la sala:', error);

            // En caso de error, establecer como guest para evitar bloqueos
            this.authService.setSession({
              roomId: roomId,
              userId: response.userId,
              userName: userName,
              role: 'guest'
            });

            this.snackBar.open('Te has unido como invitado', 'Cerrar', {
              duration: 3000,
              panelClass: ['info-snackbar']
            });

            this.router.navigate(['/room']);
          }
        });
      },
      error: (error) => {
        this.isLoading = false;
        this.snackBar.open(error.message || 'Error al unirse a la sala', 'Cerrar', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}
