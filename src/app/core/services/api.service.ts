import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  /**
   * Realiza una petición GET
   */
  get<T>(endpoint: string, params?: HttpParams, headers?: HttpHeaders): Observable<T> {
    const options = {
      params,
      headers: headers || this.getDefaultHeaders()
    };

    return this.http.get<T>(`${this.baseUrl}${endpoint}`, options)
      .pipe(catchError(this.handleError));
  }

  /**
   * Realiza una petición POST
   */
  post<T>(endpoint: string, body: any, headers?: HttpHeaders): Observable<T> {
    const options = {
      headers: headers || this.getDefaultHeaders()
    };

    return this.http.post<T>(`${this.baseUrl}${endpoint}`, body, options)
      .pipe(catchError(this.handleError));
  }

  /**
   * Realiza una petición PATCH
   */
  patch<T>(endpoint: string, body: any, headers?: HttpHeaders): Observable<T> {
    const options = {
      headers: headers || this.getDefaultHeaders()
    };

    return this.http.patch<T>(`${this.baseUrl}${endpoint}`, body, options)
      .pipe(catchError(this.handleError));
  }

  /**
   * Realiza una petición DELETE
   */
  delete<T>(endpoint: string, headers?: HttpHeaders): Observable<T> {
    const options = {
      headers: headers || this.getDefaultHeaders()
    };

    return this.http.delete<T>(`${this.baseUrl}${endpoint}`, options)
      .pipe(catchError(this.handleError));
  }

  /**
   * Headers por defecto para las peticiones
   */
  private getDefaultHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    });
  }

  /**
   * Manejo de errores HTTP
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Un error desconocido ha ocurrido';

    // Log raw backend response first
    console.error('📡 RAW HTTP ERROR RESPONSE:', {
      status: error.status,
      statusText: error.statusText,
      errorType: typeof error.error,
      errorValue: error.error,
      errorString: typeof error.error === 'string' ? error.error : JSON.stringify(error.error),
      fullError: error
    });

    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.error?.error) {
        errorMessage = error.error.error;
      } else if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else {
        errorMessage = `Error ${error.status}: ${error.statusText || 'Error del servidor'}`;
      }

      // Mensajes personalizados según el código de estado
      switch (error.status) {
        case 400:
          errorMessage = error.error?.message || error.error || 'Solicitud incorrecta';
          break;
        case 401:
          errorMessage = 'No autorizado';
          break;
        case 403:
          errorMessage = 'Acceso denegado. Solo el propietario puede realizar esta acción';
          break;
        case 404:
          errorMessage = 'Recurso no encontrado';
          break;
        case 409:
          errorMessage = error.error?.message || 'Esta canción ya está en la cola';
          break;
        case 429:
          errorMessage = error.error?.message || 'Debes esperar antes de agregar otra canción';
          break;
        case 500:
          errorMessage = 'Error del servidor. Intenta de nuevo más tarde';
          break;
      }
    }

    console.error('API Error:', error);
    return throwError(() => ({ message: errorMessage, status: error.status, originalError: error }));
  }
}
