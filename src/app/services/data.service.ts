import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { BannerImage } from '../interfaces/banner-image.interface';  // Importar la interfaz


@Injectable({
  providedIn: 'root'
})
export class DataService {
  private imgApi = 'https://allprint-backend.vercel.app/imagenes/banner';
  constructor(private http: HttpClient) {}

  getBannerImages(): Observable<BannerImage[]> {
    return this.http.get<BannerImage[]>(this.imgApi);
  }
}
