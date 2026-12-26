import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment'; // Importar environment

@Injectable({
  providedIn: 'root'
})
export class OfertaService {
  private apiUrl = `${environment.apiUrl}/api/ofertas/destacada`; // Usar variable de entorno

  constructor(private http: HttpClient) { }

  getOfertaDestacada(): Observable<any> {
    // transferCache: false para ver ofertas nuevas sin volver a compilar la web
    return this.http.get<any>(this.apiUrl, { transferCache: false }).pipe(
      map(oferta => (this.estaVigente(oferta) ? oferta : null)),
      catchError(error => {
        console.error('Error en OfertaService:', error);
        throw error;
      })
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
