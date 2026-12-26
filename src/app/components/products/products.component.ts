import { Component, DestroyRef, ElementRef, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogoService, Producto } from '../../services/catalogo.service';
import { CotizarComponent } from '../cotizar/cotizar.component';
import { TarjetaComponent } from '../tarjeta/tarjeta.component';

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [FormsModule, CotizarComponent, TarjetaComponent],
  templateUrl: './products.component.html',
  styleUrl: './products.component.css',
})
export class ProductsComponent {
  catalogo = inject(CatalogoService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);
  private elemento: HTMLElement = inject(ElementRef).nativeElement;

  texto = '';
  grupo: string | null = null;
  categoria: number | null = null;
  productos: Producto[] = this.catalogo.productos;

  constructor() {
    // La página se compila con todos los productos. El filtro del enlace se aplica
    // después de cargar, para que coincida con lo que ya está dibujado.
    afterNextRender(() => {
      this.route.queryParamMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((q) => {
        const categoria = this.catalogo.categoria(Number(q.get('categoria')));
        this.categoria = categoria?.id ?? null;
        this.grupo = categoria
          ? this.catalogo.grupoDe(categoria.id)?.clave ?? null
          : this.catalogo.grupos.find((g) => g.clave === q.get('grupo'))?.clave ?? null;
        this.filtrar();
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

  /** En celular los filtros se deslizan: deja a la vista el que está elegido. */
  private mostrarFiltroActivo() {
    setTimeout(() => {
      this.elemento.querySelectorAll<HTMLElement>('.filtros').forEach((fila) => {
        const activo = fila.querySelector<HTMLElement>('[aria-pressed=true]');
        if (activo) fila.scrollLeft = activo.offsetLeft - (fila.clientWidth - activo.offsetWidth) / 2;
      });
    });
  }

  ir(filtro: { grupo?: string; categoria?: number }) {
    this.texto = '';
    this.filtrar();
    this.router.navigate(['/productos'], { queryParams: filtro });
  }
}
