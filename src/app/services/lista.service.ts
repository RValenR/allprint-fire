import { Injectable, inject } from '@angular/core';
import { CatalogoService, Producto } from './catalogo.service';
import { DatosCliente, armarMensaje } from './mensaje-cotizacion';

export interface ItemLista {
  id: number;
  nombre: string; // se guarda por si el producto sale del catálogo
  cantidad: number | null;
  nota: string;
}

export interface LineaLista {
  item: ItemLista;
  producto?: Producto;
  nombre: string;
  /** El producto ya no está en la base: se avisa y no va en el mensaje. */
  retirado: boolean;
}

const CLAVE = 'allprint-lista-v1';
export const NOTA_MAXIMA = 120;

/** Los productos que el cliente va eligiendo para pedir una sola cotización. */
@Injectable({ providedIn: 'root' })
export class ListaService {
  private catalogo = inject(CatalogoService);

  items: ItemLista[] = [];
  /** Pasa a true cuando ya se leyó lo guardado en el navegador. */
  cargada = false;
  cliente: DatosCliente = { extra: '', fecha: '', nombre: '' };

  /** Solo en el navegador, después de mostrar la página. */
  cargar() {
    this.leer();
    this.cargada = true;
    // Otra pestaña cambió la lista
    window.addEventListener('storage', (e) => {
      if (e.key === CLAVE || e.key === null) this.leer();
    });
  }

  get lineas(): LineaLista[] {
    const alDia = this.catalogo.estado.value === 'al-dia';
    return this.items.map((item) => {
      const producto = this.catalogo.producto(item.id);
      return { item, producto, nombre: producto?.nombre ?? item.nombre, retirado: alDia && !producto };
    });
  }

  get total(): number {
    return this.lineas.filter((l) => !l.retirado).length;
  }

  get mensaje(): string {
    const lineas = this.lineas
      .filter((l) => !l.retirado)
      .map((l) => ({
        nombre: l.nombre,
        cantidad: l.item.cantidad,
        nota: l.item.nota,
        precio: l.producto?.precio,
      }));
    return armarMensaje(lineas, this.cliente);
  }

  tiene(id: number): boolean {
    return this.items.some((i) => i.id === id);
  }

  agregar(producto: Producto) {
    if (this.tiene(producto.id)) return;
    this.items = [...this.items, { id: producto.id, nombre: producto.nombre, cantidad: null, nota: '' }];
    this.guardar();
  }

  quitar(id: number) {
    this.items = this.items.filter((i) => i.id !== id);
    this.guardar();
  }

  vaciar() {
    this.items = [];
    this.guardar();
  }

  cambiar(id: number, cambio: Partial<Pick<ItemLista, 'cantidad' | 'nota'>>) {
    this.items = this.items.map((i) => (i.id === id ? { ...i, ...cambio } : i));
    this.guardar();
  }

  private leer() {
    let guardado: unknown;
    try {
      guardado = JSON.parse(localStorage.getItem(CLAVE) ?? '[]');
    } catch {
      // Sin almacenamiento o con datos dañados: la lista empieza vacía
    }
    const vistos = new Set<number>();
    this.items = (Array.isArray(guardado) ? guardado : [])
      .filter((i) => Number.isInteger(i?.id) && !vistos.has(i.id) && vistos.add(i.id))
      .map((i) => ({
        id: i.id,
        nombre: String(i.nombre ?? 'Producto'),
        cantidad: Number.isInteger(i.cantidad) && i.cantidad > 0 && i.cantidad < 100000 ? i.cantidad : null,
        nota: String(i.nota ?? '').slice(0, NOTA_MAXIMA),
      }));
  }

  private guardar() {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(this.items));
    } catch {
      // Sin almacenamiento disponible: la lista dura hasta cerrar la página
    }
  }
}
