import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { OfertaService } from './oferta.service';

describe('OfertaService', () => {
  let service: OfertaService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(OfertaService);
  });

  const responder = (responde: (http: HttpTestingController) => void) => {
    let recibido: unknown = 'nada';
    service.getOfertaDestacada().subscribe((oferta) => (recibido = oferta));
    responde(TestBed.inject(HttpTestingController));
    return recibido;
  };
  const url = (r: { url: string }) => r.url.endsWith('/api/ofertas/destacada');

  it('devuelve null si el servidor falla', () => {
    expect(
      responder((http) => http.expectOne(url).flush('', { status: 500, statusText: 'Error' })),
    ).toBeNull();
  });

  it('descarta una oferta vencida y deja pasar una vigente', () => {
    const vencida = { fecha_fin: '2020-01-01' };
    const vigente = { fecha_fin: '2999-01-01' };
    expect(responder((http) => http.expectOne(url).flush(vencida))).toBeNull();
    expect(responder((http) => http.expectOne(url).flush(vigente))).toEqual(vigente);
  });
});
