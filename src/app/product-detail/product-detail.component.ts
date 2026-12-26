import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CotizarComponent } from '../components/cotizar/cotizar.component';
import { TarjetaComponent } from '../components/tarjeta/tarjeta.component';
import { CatalogoService, Categoria, Producto } from '../services/catalogo.service';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [RouterLink, CotizarComponent, TarjetaComponent],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css',
})
export class ProductDetailComponent {
  catalogo = inject(CatalogoService);
  private title = inject(Title);
  private meta = inject(Meta);

  producto?: Producto;
  categoria?: Categoria;
  relacionados: Producto[] = [];

  constructor() {
    inject(ActivatedRoute)
      .paramMap.pipe(takeUntilDestroyed())
      .subscribe((params) => this.mostrar(Number(params.get('id'))));
  }

  private mostrar(id: number) {
    this.producto = this.catalogo.producto(id);
    if (!this.producto) return;
    this.categoria = this.catalogo.categoria(this.producto.categoria_id);
    this.relacionados = this.catalogo.relacionados(this.producto);

    const titulo = `${this.producto.nombre} en Quito | AllPrint`;
    const texto = (this.producto.descripcion ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const resumen = texto.length > 155 ? texto.slice(0, 155).replace(/\s\S*$/, '…') : texto;
    this.title.setTitle(titulo);
    this.meta.updateTag({ property: 'og:title', content: titulo });
    this.meta.updateTag({ property: 'og:url', content: `https://allprintecuador.com/producto/${id}` });
    if (resumen) {
      this.meta.updateTag({ name: 'description', content: resumen });
      this.meta.updateTag({ property: 'og:description', content: resumen });
    }
  }
}
