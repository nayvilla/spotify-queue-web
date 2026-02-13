import { Pipe, PipeTransform } from '@angular/core';

/**
 * Pipe para convertir milisegundos a formato mm:ss
 * Ejemplo: 245000ms -> "4:05"
 */
@Pipe({
  name: 'duration',
  standalone: true
})
export class DurationPipe implements PipeTransform {
  transform(milliseconds: number | null | undefined): string {
    if (!milliseconds || milliseconds < 0) {
      return '0:00';
    }

    const totalSeconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  }
}
