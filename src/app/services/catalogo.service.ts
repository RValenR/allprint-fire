import { Injectable } from '@angular/core';
import datos from '../datos/catalogo.json';
import { FOTOS, FOTOS_ENTERAS, GRUPOS, Grupo } from '../datos/contenido';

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
}

export interface GrupoConCategorias extends Grupo {
  lista: Categoria[];
}

const sinTildes = (texto: string) =>
  texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

@Injectable({ providedIn: 'root' })
export class CatalogoService {
  readonly parametros: Record<string, string> = datos.parametros;
  readonly categorias: Categoria[] = datos.categorias;
  readonly grupos: GrupoConCategorias[] = this.armarGrupos();
  readonly productos: Producto[] = this.ordenar(datos.productos);

  producto(id: number): Producto | undefined {
    return this.productos.find((p) => p.id === id);
  }

  categoria(id: number): Categoria | undefined {
    return this.categorias.find((c) => c.id === id);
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

  private armarGrupos(): GrupoConCategorias[] {
    const conGrupo = new Set(GRUPOS.flatMap((g) => g.categorias));
    const nuevas = this.categorias.filter((c) => !conGrupo.has(c.id));
    return GRUPOS.map((g, i) => ({
      ...g,
      lista: [
        ...g.categorias
          .map((id) => this.categorias.find((c) => c.id === id))
          .filter((c): c is Categoria => !!c),
        ...(i === GRUPOS.length - 1 ? nuevas : []),
      ],
    }));
  }

  private ordenar(productos: Producto[]): Producto[] {
    const orden = this.grupos.flatMap((g) => g.lista.map((c) => c.id));
    return [...productos].sort(
      (a, b) => orden.indexOf(a.categoria_id) - orden.indexOf(b.categoria_id) || a.id - b.id,
    );
  }
}
