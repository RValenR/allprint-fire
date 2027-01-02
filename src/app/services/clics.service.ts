import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../environments/environment';

export type Boton = 'producto' | 'lista' | 'copiar-lista' | 'consulta';

/**
 * Cuenta los clics que llevan a WhatsApp. Solo suma uno al total del día: no guarda
 * nada de la persona ni usa cookies. Se consulta con "npm run clics".
 */
@Injectable({ providedIn: 'root' })
export class ClicsService {
  private router = inject(Router);

  contar(boton: Boton, productos: number[] = []) {
    const pagina = this.router.url.split(/[/?#]/)[1] || 'inicio';
    try {
      // sendBeacon termina de enviarse aunque se abra WhatsApp encima
      navigator.sendBeacon(`${environment.apiUrl}/api/clic`, JSON.stringify({ boton, pagina, productos }));
    } catch {
      // Contar nunca debe impedir que se abra WhatsApp
    }
  }
}
