import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogoService, Producto } from '../../services/catalogo.service';

@Component({
  selector: 'app-tarjeta',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink],
  template: `
    <a [routerLink]="['/producto', producto.id]">
      <span class="foto">
        <img [src]="catalogo.foto(producto)" [class.entera]="catalogo.fotoEntera(producto)" alt=""
          [attr.loading]="primera ? 'eager' : 'lazy'" width="600" height="450">
      </span>
      <span class="nombre">{{ producto.nombre }}</span>
      @if (texto) { <span class="texto">{{ texto }}</span> }
      @if (precio) { <span class="precio">{{ precio }}</span> }
    </a>
  `,
  styles: `
    a { display: flex; flex-direction: column; gap: 10px; color: inherit; text-decoration: none; scroll-margin-top: 240px; }
    .foto { display: block; aspect-ratio: 4 / 3; overflow: hidden; background: #fff; border: 1px solid var(--linea); }
    img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .25s ease; }
    img.entera { object-fit: contain; padding: 8px; }
    a:hover img { transform: scale(1.04); }
    /* La sección puede dar su color con --tinta y --tinta-texto */
    a:hover .foto { outline: 6px solid var(--tinta, transparent); }
    .nombre { font-size: 1.0625rem; line-height: 1.25; font-weight: 700; overflow-wrap: anywhere; }
    a:hover .nombre { color: var(--tinta-texto, inherit); text-decoration: underline; text-underline-offset: 4px; }
    .texto { font-size: 1rem; line-height: 1.45; color: var(--gris); }
    .precio { font-weight: 700; color: var(--rojo); }
    @media (prefers-reduced-motion: reduce) { img { transition: none; } a:hover img { transform: none; } }
  `
})
export class TarjetaComponent {
  @Input({ required: true }) producto!: Producto;
  @Input() texto?: string;
  @Input() precio?: string;
  /** Se ve al abrir la página: su foto se carga sin esperar. */
  @Input() primera = false;

  constructor(public catalogo: CatalogoService) {}
}
