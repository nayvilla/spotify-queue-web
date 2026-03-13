import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-spotify-callback',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="callback-container">
      <div class="callback-content">
        <div class="spinner"></div>
        <h2>{{ message }}</h2>
        <p>{{ subMessage }}</p>
        <p class="closing-text">Redirigiendo de vuelta a la sala...</p>
      </div>
    </div>
  `,
  styles: [`
    .callback-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #191414 0%, #1db954 100%);
      padding: 2rem;
    }

    .callback-content {
      text-align: center;
      color: white;
      max-width: 400px;
    }

    .spinner {
      width: 60px;
      height: 60px;
      border: 4px solid rgba(255, 255, 255, 0.3);
      border-top-color: #1db954;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 2rem;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    h2 {
      margin: 0 0 1rem 0;
      font-size: 1.5rem;
    }

    p {
      margin: 0 0 0.5rem 0;
      color: rgba(255, 255, 255, 0.8);
    }

    .closing-text {
      margin-top: 2rem;
      font-size: 0.9rem;
      font-style: italic;
      color: rgba(255, 255, 255, 0.6);
    }
  `]
})
export class SpotifyCallbackComponent implements OnInit {
  message: string = '¡Conexión exitosa!';
  subMessage: string = 'Spotify se ha conectado correctamente';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Leer parámetros de la URL del callback
    this.route.queryParams.subscribe(params => {
      const success = params['success'] === 'true';
      const roomId = params['roomId'];
      const error = params['error'];

      if (success && roomId) {
        // ✅ Conexión exitosa
        this.message = '¡Conexión exitosa!';
        this.subMessage = 'Spotify conectado correctamente';
        console.log('✅ Spotify conectado correctamente para roomId:', roomId);

        // Redirigir de vuelta a la sala después de 2 segundos
        setTimeout(() => {
          this.router.navigate(['/room']);
        }, 2000);
      } else {
        // ❌ Hubo un error
        this.message = 'Error en la conexión';
        this.subMessage = error || 'Error desconocido al conectar Spotify';
        console.error('❌ Error al conectar Spotify:', this.subMessage);

        // Redirigir de vuelta a la sala después de 3 segundos
        setTimeout(() => {
          this.router.navigate(['/room']);
        }, 3000);
      }
    });
  }
}
