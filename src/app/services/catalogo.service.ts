import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, timeout } from 'rxjs';
import { environment } from '../../environments/environment';
import datos from '../datos/catalogo.json';
import { rutaCategoria } from '../datos/enlaces';
import { FOTOS, FOTOS_ENTERAS, GRUPOS, Grupo, conNombreCorregido, productoCorregido } from '../datos/contenido';

export interface Categoria {
  id: number;
  nombre: string;
}

export interface Producto {
  id: number;
  nombre: string;
  url: string;
  descripcion: string | null;
  categoria_id: number;
  precio?: number | null; // hoy la base no lo tiene: todo es a consultar
}

export interface GrupoConCategorias extends Grupo {
  lista: Categoria[];
}

interface Datos {
  parametros: Record<string, string>;
  categorias: Categoria[];
  productos: Producto[];
}

/** guardado: los datos de la última compilación. Luego se piden los de la base. */
export type EstadoCatalogo = 'guardado' | 'al-dia' | 'sin-conexion';

// Las categorías nuevas aparecen aquí hasta que se les asigne un grupo en contenido.ts
const OTROS: Grupo = {
  clave: 'otros',
  nombre: 'Otros servicios',
  corto: 'Otros',
  categorias: [],
};

const sinTildes = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  private http = inject(HttpClient);

  parametros: Record<string, string> = {};
  categorias: Categoria[] = [];
  grupos: GrupoConCategorias[] = [];
  productos: Producto[] = [];
  /** Avisa cada vez que cambian los datos. */
  readonly estado = new BehaviorSubject<EstadoCatalogo>('guardado');

  constructor() {
    this.usar(datos);
  }

  /** Trae lo último de la base. Si falla, se quedan los productos guardados. */
  actualizar() {
    this.http
      .get<Datos>(`${environment.apiUrl}/api/catalogo`)
      .pipe(timeout(20000))
      .subscribe({
        next: (nuevos) => {
          const completos = nuevos?.categorias?.length && nuevos?.productos?.length;
          if (completos) this.usar(nuevos);
          this.estado.next(completos ? 'al-dia' : 'sin-conexion');
        },
        error: () => this.estado.next('sin-conexion'),
      });
  }

  private usar(d: Datos) {
    this.parametros = { ...this.parametros, ...d.parametros };
    this.categorias = d.categorias.map(conNombreCorregido);
    this.grupos = this.armarGrupos();
    this.productos = this.ordenar(d.productos.map(productoCorregido).map((p) => ({ ...p, url: (p.url ?? '').trim() })));
  }

  whatsapp(mensaje: string): string {
    return `https://wa.me/${this.parametros['whatsapp_numero']}?text=${encodeURIComponent(mensaje)}`;
  }

  /** 593985081616 se muestra como 098 508 1616 */
  get telefono(): string {
    return (this.parametros['whatsapp_numero'] ?? '')
      .replace(/^593/, '0')
      .replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
  }

  /** Para escribir sin haber elegido productos. */
  get consulta(): string {
    return this.whatsapp('Hola AllPrint, tengo una consulta: ');
  }

  producto(id: number): Producto | undefined {
    return this.productos.find((p) => p.id === id);
  }

  categoria(id: number): Categoria | undefined {
    return this.categorias.find((c) => c.id === id);
  }

  /** La categoría de /categoria/sellos-de-caucho-9. Si no es exacta, manda el número. */
  categoriaDe(slug: string, exacta: boolean): Categoria | undefined {
    const categoria = this.categoria(Number(slug.match(/(\d+)$/)?.[1]));
    if (!categoria || (exacta && rutaCategoria(categoria) !== `/categoria/${slug}`)) return undefined;
    return categoria;
  }

  enlaceCategoria(categoriaId: number): string {
    const categoria = this.categoria(categoriaId);
    return categoria ? rutaCategoria(categoria) : '/productos';
  }

  grupoDe(categoriaId: number): GrupoConCategorias | undefined {
    return this.grupos.find((g) => g.lista.some((c) => c.id === categoriaId));
  }

  filtrar(filtro: { texto?: string; grupo?: string | null; categoria?: number | null }): Producto[] {
    const palabras = sinTildes(filtro.texto ?? '').split(/\s+/).filter(Boolean);
    return this.productos.filter((p) => {
      if (filtro.categoria && p.categoria_id !== filtro.categoria) return false;
      if (filtro.grupo && this.grupoDe(p.categoria_id)?.clave !== filtro.grupo) return false;
      if (!palabras.length) return true;
      const donde = sinTildes(
        `${p.nombre} ${this.categoria(p.categoria_id)?.nombre ?? ''} ${p.descripcion ?? ''}`,
      );
      return palabras.every((palabra) => donde.includes(palabra));
    });
  }

  relacionados(producto: Producto, cuantos = 4): Producto[] {
    const grupo = this.grupoDe(producto.categoria_id);
    const otros = this.productos.filter((p) => p.id !== producto.id);
    const mismaCategoria = otros.filter((p) => p.categoria_id === producto.categoria_id);
    const mismoGrupo = otros.filter(
      (p) => p.categoria_id !== producto.categoria_id && this.grupoDe(p.categoria_id) === grupo,
    );
    return [...mismaCategoria, ...mismoGrupo].slice(0, cuantos);
  }

  /** Foto limpia del producto; si no hay recorte para su afiche actual, el afiche. */
  foto(producto: Producto): string {
    if (!producto.url) return 'assets/images/allprint-logo1.webp';
    return this.tieneRecorte(producto)
      ? `assets/productos/${producto.id}.webp`
      : this.afiche(producto, 700);
  }

  fotoEntera(producto: Producto): boolean {
    return !this.tieneRecorte(producto) || FOTOS_ENTERAS.includes(producto.id);
  }

  tieneRecorte(producto: Producto): boolean {
    const version = FOTOS[producto.id];
    return !!version && producto.url.includes(`/v${version}/`);
  }

  /** Afiche original en versión liviana: Cloudinary lo achica y lo comprime. */
  afiche(producto: Producto, ancho = 1000): string {
    return producto.url.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${ancho}/`);
  }

  /** El mismo afiche para la vista previa de WhatsApp y redes, que piden JPG. */
  imagenCompartir(producto: Producto): string | undefined {
    if (!producto.url.includes('/image/upload/')) return undefined;
    return producto.url.replace('/image/upload/', '/image/upload/f_jpg,q_auto,c_limit,w_1200/');
  }

  private armarGrupos(): GrupoConCategorias[] {
    const conGrupo = new Set(GRUPOS.flatMap((g) => g.categorias));
    const nuevas = this.categorias.filter((c) => !conGrupo.has(c.id));
    const grupos = GRUPOS.map((g) => ({
      ...g,
      lista: g.categorias
        .map((id) => this.categorias.find((c) => c.id === id))
        .filter((c): c is Categoria => !!c),
    }));
    if (nuevas.length) grupos.push({ ...OTROS, lista: nuevas });
    return grupos.filter((g) => g.lista.length);
  }

  private ordenar(productos: Producto[]): Producto[] {
    const orden = this.grupos.flatMap((g) => g.lista.map((c) => c.id));
    const lugar = (p: Producto) => {
      const i = orden.indexOf(p.categoria_id);
      return i < 0 ? orden.length : i;
    };
    return [...productos].sort((a, b) => lugar(a) - lugar(b) || a.id - b.id);
  }
}
