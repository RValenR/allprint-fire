import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, Scroll, convertToParamMap } from '@angular/router';
import { combineLatest } from 'rxjs';
import { TEXTOS_CATEGORIAS } from '../../datos/contenido';
import { rutaCategoria } from '../../datos/enlaces';
import { CatalogoService, Producto } from '../../services/catalogo.service';
import { SeoService } from '../../services/seo.service';
import { AgregarListaComponent } from '../agregar-lista/agregar-lista.component';
import { CotizarComponent } from '../cotizar/cotizar.component';
import { TarjetaComponent } from '../tarjeta/tarjeta.component';

@Component({
  selector: 'app-products',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, AgregarListaComponent, CotizarComponent, TarjetaComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css'
})
export class ProductsComponent {
  catalogo = inject(CatalogoService);
  private seo = inject(SeoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private cambios = inject(ChangeDetectorRef);
  private elemento: HTMLElement = inject(ElementRef).nativeElement;

  texto = '';
  grupo: string | null = null;
  categoria: number | null = null;
  productos: Producto[] = [];
  /** La categoría no está en los datos guardados: puede ser nueva y hay que esperar a la base. */
  buscando = false;
  /** Dónde se queda la página tras elegir un filtro: su altura, o el comienzo de la lista. */
  private volverA: number | 'lista' | null = null;

  constructor() {
    // Cada categoría se compila con sus productos. El grupo (?grupo=) se aplica después
    // de cargar, para que coincida con lo que ya está dibujado.
    this.aplicar(this.route.snapshot.paramMap.get('slug'), convertToParamMap({}));
    afterNextRender(() => {
      // Al navegar, Angular sube al inicio de la página; con un filtro se queda en la lista.
      // Va en una microtarea para correr después de esa subida, sin que se note.
      this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((evento) => {
        if (evento instanceof Scroll && this.volverA !== null) {
          queueMicrotask(() => this.restaurarPosicion());
        }
      });
      combineLatest([this.route.paramMap, this.route.queryParamMap, this.catalogo.estado]).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(([params, q]) => {
        // Los enlaces de antes, /productos?categoria=9, pasan a la página de la categoría
        const anterior = this.catalogo.categoria(Number(q.get('categoria')));
        if (anterior) {
          this.router.navigateByUrl(rutaCategoria(anterior), { replaceUrl: true });
          return;
        }
        this.aplicar(params.get('slug'), q);
        this.cambios.detectChanges();
        this.mostrarFiltroActivo();
      });
    });
  }

  private aplicar(slug: string | null, q: ParamMap) {
    const guardado = this.catalogo.estado.value === 'guardado';
    const categoria = slug ? this.catalogo.categoriaDe(slug, guardado) : undefined;
    this.buscando = !!slug && !categoria && guardado;
    this.categoria = categoria?.id ?? null;
    this.grupo = categoria
      ? this.catalogo.grupoDe(categoria.id)?.clave ?? null
      : this.catalogo.grupos.find((g) => g.clave === q.get('grupo'))?.clave ?? null;
    this.filtrar();
    this.ponerSeo();
  }

  private ponerSeo() {
    const categoria = this.categoria && this.catalogo.categoria(this.categoria);
    if (!categoria) {
      this.seo.poner({
        titulo: 'Productos | AllPrint, imprenta en Quito',
        descripcion: 'Catálogo de AllPrint, imprenta digital en Quito: documentos autorizados por el SRI, publicidad, regalos con tu marca, carnets y textil. Arma tu lista y cotiza por WhatsApp.',
        ruta: this.buscando ? undefined : '/productos',
      });
      return;
    }
    const ruta = rutaCategoria(categoria);
    const productos = this.catalogo.filtrar({ categoria: categoria.id });
    this.seo.poner({
      titulo: `${categoria.nombre} en Quito: opciones y cotización | AllPrint`,
      descripcion: this.textoCategoria ?? `${categoria.nombre} en Quito. Imprenta digital con equipos propios y entrega a domicilio. Cotiza por WhatsApp.`,
      // Con un solo producto las dos páginas serían casi iguales: Google debe mostrar la del producto
      ruta: productos.length === 1 ? `/producto/${productos[0].id}` : ruta,
      imagen: productos[0] && this.catalogo.imagenCompartir(productos[0]),
      datos: this.seo.camino([{ nombre: 'Productos', ruta: '/productos' }, { nombre: categoria.nombre, ruta }]),
    });
  }

  get textoCategoria(): string | undefined {
    return this.categoria ? TEXTOS_CATEGORIAS[this.categoria] : undefined;
  }

  get titulo(): string {
    if (this.buscando) return 'Buscando la categoría';
    if (this.categoria) return this.catalogo.categoria(this.categoria)?.nombre ?? 'Productos';
    return this.catalogo.grupos.find((g) => g.clave === this.grupo)?.nombre ?? 'Productos';
  }

  get categoriasDelGrupo() {
    return this.catalogo.grupos.find((g) => g.clave === this.grupo)?.lista ?? [];
  }

  filtrar() {
    // Al buscar se mira en todo el catálogo, no solo en el grupo abierto
    if (this.buscando && !this.texto.trim()) {
      this.productos = [];
      return;
    }
    this.productos = this.texto.trim()
      ? this.catalogo.filtrar({ texto: this.texto })
      : this.catalogo.filtrar({ grupo: this.grupo, categoria: this.categoria });
  }

  buscar() {
    this.recordarPosicion();
    this.filtrar();
    this.cambios.detectChanges();
    this.restaurarPosicion();
  }

  private get inicioDeLaLista(): number {
    const catalogo = this.elemento.querySelector('.catalogo')!;
    const barra = parseFloat(getComputedStyle(this.elemento.querySelector('.fijo')!).top) || 0;
    return Math.ceil(catalogo.getBoundingClientRect().top + window.scrollY - barra);
  }

  private recordarPosicion() {
    this.volverA = window.scrollY >= this.inicioDeLaLista ? 'lista' : window.scrollY;
  }

  private restaurarPosicion() {
    if (this.volverA === null) return;
    window.scrollTo(0, this.volverA === 'lista' ? this.inicioDeLaLista : this.volverA);
    this.volverA = null;
  }

  /** En celular los filtros se deslizan: deja a la vista el que está elegido. */
  private mostrarFiltroActivo() {
    setTimeout(() => {
      this.elemento.querySelectorAll<HTMLElement>('.filtros').forEach((fila) => {
        const activo = fila.querySelector<HTMLElement>('[aria-pressed=true]');
        if (!activo) return;
        const izquierda = activo.getBoundingClientRect().left - fila.getBoundingClientRect().left;
        fila.scrollLeft += izquierda - (fila.clientWidth - activo.offsetWidth) / 2;
      });
    });
  }

  ir(filtro: { grupo?: string; categoria?: number }) {
    this.recordarPosicion();
    this.texto = '';
    this.filtrar();
    if (filtro.categoria) this.router.navigateByUrl(this.catalogo.enlaceCategoria(filtro.categoria));
    else this.router.navigate(['/productos'], { queryParams: filtro });
  }
}
