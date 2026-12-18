import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'statusLabel',
})
export class StatusLabelPipe implements PipeTransform {
  // Provisoire : le CLI génère transform(value: unknown, ...args: unknown[]). Réduit à une valeur renvoyée telle quelle, pour passer le lint.
  transform(value: string): string {
    return value;
  }
}
