import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CLIENTES, DESTACADOS, Destacado } from '../../datos/contenido';
import { CatalogoService, Producto } from '../../services/catalogo.service';
import { TarjetaComponent } from '../tarjeta/tarjeta.component';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [RouterLink, TarjetaComponent],
  templateUrl: './main.component.html',
  styleUrl: './main.component.css',
})
export class MainComponent {
  catalogo = inject(CatalogoService);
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

  get consulta(): string {
    const mensaje = encodeURIComponent('Hola AllPrint, tengo una consulta: ');
    return `https://wa.me/${this.catalogo.parametros['whatsapp_numero']}?text=${mensaje}`;
  }

  /** Las fotos de la portada llevan al catálogo si ese producto ya no existe. */
  enlace(id: number): string {
    return this.catalogo.producto(id) ? `/producto/${id}` : '/productos';
  }
}
