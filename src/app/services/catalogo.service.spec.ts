import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DESTACADOS } from '../datos/contenido';
import { CatalogoService } from './catalogo.service';

describe('CatalogoService', () => {
  let catalogo: CatalogoService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    catalogo = TestBed.inject(CatalogoService);
  });

  it('pone cada categoría en un solo grupo', () => {
    const enGrupos = catalogo.grupos.flatMap((g) => g.lista.map((c) => c.id)).sort((a, b) => a - b);
    const todas = catalogo.categorias.map((c) => c.id).sort((a, b) => a - b);
    expect(enGrupos).toEqual(todas);
  });

  it('usa los colores en el orden CMYK', () => {
    expect(catalogo.grupos.map((g) => g.color)).toEqual(['cian', 'magenta', 'amarillo', 'negro']);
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

  describe('al actualizar desde la base', () => {
    const pedido = () =>
      TestBed.inject(HttpTestingController).expectOne((r) => r.url.endsWith('/api/catalogo'));
    const producto = { id: 900, nombre: 'Lonas', url: null, descripcion: null, categoria_id: 800 };
    const nuevos = {
      parametros: { whatsapp_numero: '593999999999' },
      categorias: [{ id: 800, nombre: 'Rotulación' }],
      productos: [producto],
    };

    it('reemplaza lo guardado por lo que hay en la base', () => {
      catalogo.actualizar();
      pedido().flush(nuevos);
      expect(catalogo.estado.value).toBe('al-dia');
      expect(catalogo.productos.map((p) => p.id)).toEqual([900]);
      expect(catalogo.parametros['whatsapp_numero']).toBe('593999999999');
    });

    it('acepta un producto sin foto y muestra su categoría nueva en Otros', () => {
      catalogo.actualizar();
      pedido().flush(nuevos);
      expect(catalogo.foto(catalogo.productos[0])).toContain('allprint-logo');
      expect(catalogo.grupoDe(800)?.clave).toBe('otros');
    });

    it('conserva lo guardado si el servidor falla o responde vacío', () => {
      const antes = catalogo.productos.length;
      catalogo.actualizar();
      pedido().flush('', { status: 500, statusText: 'Error' });
      expect(catalogo.estado.value).toBe('sin-conexion');
      catalogo.actualizar();
      pedido().flush({ parametros: {}, categorias: [], productos: [] });
      expect(catalogo.estado.value).toBe('sin-conexion');
      expect(catalogo.productos.length).toBe(antes);
    });
  });
});
