import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CLIENTES, DESTACADOS, Destacado } from '../../datos/contenido';
import { CatalogoService, Producto } from '../../services/catalogo.service';
import { ClicsService } from '../../services/clics.service';
import { TarjetaComponent } from '../tarjeta/tarjeta.component';

@Component({
  selector: 'app-main',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, TarjetaComponent],
  templateUrl: './main.component.html',
  styleUrl: './main.component.css'
})
export class MainComponent {
  catalogo = inject(CatalogoService);
  clics = inject(ClicsService);
  clientes = CLIENTES;
  destacados: (Destacado & { producto: Producto })[] = [];

  constructor() {
    this.catalogo.estado.pipe(takeUntilDestroyed()).subscribe(() => {
      this.destacados = DESTACADOS.flatMap((d) => {
        const producto = this.catalogo.producto(d.id);
        return producto ? [{ ...d, producto }] : [];
      });
    });
  }

  /** Las fotos de la portada llevan al catálogo si ese producto ya no existe. */
  enlace(id: number): string {
    return this.catalogo.producto(id) ? `/producto/${id}` : '/productos';
  }
}
