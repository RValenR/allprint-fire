import { TestBed } from '@angular/core/testing';
import { DESTACADOS } from '../datos/contenido';
import { CatalogoService } from './catalogo.service';

describe('CatalogoService', () => {
  let catalogo: CatalogoService;

  beforeEach(() => {
    catalogo = TestBed.inject(CatalogoService);
  });

  it('pone cada categoría en un solo grupo', () => {
    const enGrupos = catalogo.grupos.flatMap((g) => g.lista.map((c) => c.id)).sort((a, b) => a - b);
    const todas = catalogo.categorias.map((c) => c.id).sort((a, b) => a - b);
    expect(enGrupos).toEqual(todas);
  });

  it('busca igual con tilde, sin tilde o en mayúsculas', () => {
    const ids = (texto: string) => catalogo.filtrar({ texto }).map((p) => p.id);
    expect(ids('carnet').length).toBeGreaterThan(0);
    expect(ids('CÁRNET')).toEqual(ids('carnet'));
  });

  it('devuelve una lista vacía si nada coincide', () => {
    expect(catalogo.filtrar({ texto: 'helicóptero' })).toEqual([]);
  });

  it('los destacados del inicio existen en el catálogo', () => {
    for (const d of DESTACADOS) expect(catalogo.producto(d.id)).toBeTruthy();
  });

  it('usa el afiche nuevo si cambia la foto de un producto', () => {
    const producto = catalogo.productos.find((p) => catalogo.tieneRecorte(p))!;
    const conFotoNueva = { ...producto, url: producto.url.replace(/\/v\d+\//, '/v1/') };
    expect(catalogo.foto(producto)).toContain('assets/productos/');
    expect(catalogo.foto(conFotoNueva)).toContain('f_auto,q_auto');
  });
});
