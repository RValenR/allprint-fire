import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { combineLatest } from 'rxjs';
import { AgregarListaComponent } from '../components/agregar-lista/agregar-lista.component';
import { CotizarComponent } from '../components/cotizar/cotizar.component';
import { TarjetaComponent } from '../components/tarjeta/tarjeta.component';
import { rutaCategoria } from '../datos/enlaces';
import { CatalogoService, Categoria, EstadoCatalogo, Producto } from '../services/catalogo.service';
import { ListaService } from '../services/lista.service';
import { SeoService } from '../services/seo.service';

@Component({
  selector: 'app-product-detail',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, AgregarListaComponent, CotizarComponent, TarjetaComponent],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.css'
})
export class ProductDetailComponent {
  catalogo = inject(CatalogoService);
  lista = inject(ListaService);
  private seo = inject(SeoService);

  estado: EstadoCatalogo = 'guardado';
  producto?: Producto;
  categoria?: Categoria;
  relacionados: Producto[] = [];

  constructor() {
    combineLatest([inject(ActivatedRoute).paramMap, this.catalogo.estado])
      .pipe(takeUntilDestroyed())
      .subscribe(([params, estado]) => {
        this.estado = estado;
        this.mostrar(Number(params.get('id')));
      });
  }

  private mostrar(id: number) {
    this.producto = this.catalogo.producto(id);
    if (!this.producto) {
      this.seo.poner({ titulo: 'Producto | AllPrint' });
      return;
    }
    this.categoria = this.catalogo.categoria(this.producto.categoria_id);
    this.relacionados = this.catalogo.relacionados(this.producto);

    const texto = (this.producto.descripcion ?? '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const ruta = `/producto/${id}`;
    this.seo.poner({
      titulo: `${this.producto.nombre} en Quito | AllPrint`,
      descripcion: texto.length > 155 ? texto.slice(0, 155).replace(/\s\S*$/, '…') : texto,
      ruta,
      imagen: this.catalogo.imagenCompartir(this.producto),
      datos: this.seo.camino([
        { nombre: 'Productos', ruta: '/productos' },
        ...(this.categoria ? [{ nombre: this.categoria.nombre, ruta: rutaCategoria(this.categoria) }] : []),
        { nombre: this.producto.nombre, ruta },
      ]),
    });
  }
}
