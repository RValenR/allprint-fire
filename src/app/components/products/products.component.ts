import { ChangeDetectionStrategy, ChangeDetectorRef, Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, Scroll } from '@angular/router';
import { combineLatest } from 'rxjs';
import { CatalogoService, Producto } from '../../services/catalogo.service';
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
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private cambios = inject(ChangeDetectorRef);
  private elemento: HTMLElement = inject(ElementRef).nativeElement;

  texto = '';
  grupo: string | null = null;
  categoria: number | null = null;
  productos: Producto[] = this.catalogo.productos;
  /** Dónde se queda la página tras elegir un filtro: su altura, o el comienzo de la lista. */
  private volverA: number | 'lista' | null = null;

  constructor() {
    // La página se compila con todos los productos. El filtro del enlace se aplica
    // después de cargar, para que coincida con lo que ya está dibujado.
    afterNextRender(() => {
      // Al navegar, Angular sube al inicio de la página; con un filtro se queda en la lista.
      // Va en una microtarea para correr después de esa subida, sin que se note.
      this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((evento) => {
        if (evento instanceof Scroll && this.volverA !== null) {
          queueMicrotask(() => this.restaurarPosicion());
        }
      });
      combineLatest([this.route.queryParamMap, this.catalogo.estado]).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(([q]) => {
        const categoria = this.catalogo.categoria(Number(q.get('categoria')));
        this.categoria = categoria?.id ?? null;
        this.grupo = categoria
          ? this.catalogo.grupoDe(categoria.id)?.clave ?? null
          : this.catalogo.grupos.find((g) => g.clave === q.get('grupo'))?.clave ?? null;
        this.filtrar();
        this.cambios.detectChanges();
        this.mostrarFiltroActivo();
      });
    });
  }

  get titulo(): string {
    if (this.categoria) return this.catalogo.categoria(this.categoria)?.nombre ?? 'Productos';
    return this.catalogo.grupos.find((g) => g.clave === this.grupo)?.nombre ?? 'Productos';
  }

  get categoriasDelGrupo() {
    return this.catalogo.grupos.find((g) => g.clave === this.grupo)?.lista ?? [];
  }

  filtrar() {
    // Al buscar se mira en todo el catálogo, no solo en el grupo abierto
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
    this.router.navigate(['/productos'], { queryParams: filtro });
  }
}
