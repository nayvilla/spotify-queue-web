import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-auto-refresh-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="dialog-overlay">
      <div class="dialog-container">
        <!-- Header con gradiente -->
        <div class="dialog-header">
          <div class="header-top">
            <div class="icon-wrapper">
              <mat-icon class="dialog-icon primary">sync</mat-icon>
            </div>
            <h2>Renovación Automática</h2>
          </div>
          <div class="accent-line"></div>
        </div>

        <!-- Content -->
        <mat-dialog-content class="dialog-content">
          <div class="content-wrapper">
            <p class="dialog-message">
              ¿Deseas que renovemos tu conexión con Spotify automáticamente?
            </p>
            <p class="dialog-subtitle">
              Sin esto, tendrás que reconectar cada hora.
            </p>

            <div class="benefits">
              <div class="benefit-item">
                <mat-icon class="benefit-icon">check_circle</mat-icon>
                <span>Sesión continua sin interrupciones</span>
              </div>
              <div class="benefit-item">
                <mat-icon class="benefit-icon">schedule</mat-icon>
                <span>Renovación automática 5 min antes de expirar</span>
              </div>
              <div class="benefit-item">
                <mat-icon class="benefit-icon">security</mat-icon>
                <span>Completamente seguro y autorizado por ti</span>
              </div>
            </div>
          </div>
        </mat-dialog-content>

        <!-- Actions -->
        <div class="dialog-actions">
          <button
            mat-button
            (click)="onCancel()"
            class="cancel-button"
          >
            <mat-icon>close</mat-icon>
            Rechazar
          </button>
          <button
            mat-raised-button
            (click)="onAccept()"
            class="accept-button"
          >
            <mat-icon>check_circle</mat-icon>
            Aceptar
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dialog-overlay {
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .dialog-container {
      background: linear-gradient(135deg, rgba(15, 15, 15, 0.95) 0%, rgba(26, 26, 26, 0.95) 100%);
      border: 1px solid #282828;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.8);
      min-width: 380px;
      max-width: 450px;
    }

    .dialog-header {
      padding: 28px 28px 0;
    }

    .header-top {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .icon-wrapper {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 48px;
      background: linear-gradient(135deg, #1db954 0%, #1ed760 100%);
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(29, 185, 84, 0.3);
      flex-shrink: 0;
    }

    .dialog-icon {
      color: #ffffff !important;
      font-size: 28px !important;
      width: 28px !important;
      height: 28px !important;
    }

    h2 {
      margin: 0;
      color: #ffffff;
      font-size: 22px;
      font-weight: 700;
      letter-spacing: -0.3px;
    }

    .accent-line {
      height: 2px;
      background: linear-gradient(90deg, #1db954 0%, transparent 100%);
      margin-top: 20px;
      margin-bottom: 0;
    }

    mat-dialog-content {
      padding: 0 !important;
    }

    .dialog-content {
      padding: 28px 60px 24px;
    }

    .content-wrapper {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .dialog-message {
      margin: 0;
      padding-left: 12px;
      font-size: 15px;
      color: #ffffff;
      line-height: 1.6;
      font-weight: 500;
      letter-spacing: -0.2px;
    }

    .dialog-subtitle {
      margin: 0;
      padding-left: 12px;
      font-size: 13px;
      color: #b3b3b3;
      line-height: 1.5;
    }

    .benefits {
      display: flex;
      flex-direction: column;
      gap: 14px;
      padding: 20px;
      background: rgba(29, 185, 84, 0.08);
      border-left: 4px solid #1db954;
      border-radius: 12px;
      margin-top: 8px;
    }

    .benefit-item {
      display: flex;
      align-items: center;
      gap: 14px;
      font-size: 13px;
      color: #b3b3b3;
      line-height: 1.4;
    }

    .benefit-icon {
      color: #1db954 !important;
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
      flex-shrink: 0;
    }

    .dialog-actions {
      display: flex;
      gap: 12px;
      padding: 24px 28px;
      border-top: 1px solid rgba(255, 255, 255, 0.05);
      background: rgba(0, 0, 0, 0.3);
    }

    .cancel-button {
      flex: 1;
      color: #b3b3b3 !important;
      border: 1px solid #282828;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .cancel-button:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff !important;
      border-color: #404040;
    }

    .cancel-button mat-icon {
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
      margin-right: 8px;
    }

    .accept-button {
      flex: 1;
      background: linear-gradient(135deg, #1db954 0%, #1ed760 100%) !important;
      color: #000000 !important;
      border-radius: 8px;
      font-weight: 600;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(29, 185, 84, 0.3);
    }

    .accept-button:hover {
      box-shadow: 0 6px 20px rgba(29, 185, 84, 0.5);
      transform: translateY(-2px);
    }

    .accept-button mat-icon {
      font-size: 18px !important;
      width: 18px !important;
      height: 18px !important;
      margin-right: 8px;
    }
  `]
})
export class AutoRefreshDialogComponent {
  constructor(private dialogRef: MatDialogRef<AutoRefreshDialogComponent>) {}

  onAccept(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
