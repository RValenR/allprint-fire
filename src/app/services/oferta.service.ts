import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { EMPTY, Observable, of } from 'rxjs';
import { catchError, map, timeout } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OfertaService {
  private apiUrl = `${environment.apiUrl}/api/ofertas/destacada`;
  private http = inject(HttpClient);
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  /** La oferta vigente, o null si no hay o si el servidor no responde. */
  getOfertaDestacada(): Observable<any> {
    // Se pide solo en el navegador, para ver ofertas nuevas sin volver a compilar la web
    if (!this.enNavegador) return EMPTY;
    return this.http.get<any>(this.apiUrl).pipe(
      timeout(15000),
      map((oferta) => (this.estaVigente(oferta) ? oferta : null)),
      catchError(() => of(null)),
    );
  }

  // Una oferta sin fecha de fin se considera vigente. El día de fin cuenta completo.
  private estaVigente(oferta: any): boolean {
    if (!oferta) return false;
    if (!oferta.fecha_fin) return true;
    const fin = new Date(oferta.fecha_fin);
    fin.setDate(fin.getDate() + 1);
    return fin.getTime() > Date.now();
  }
}
