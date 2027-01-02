import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { Producto } from '../../services/catalogo.service';
import { ListaService } from '../../services/lista.service';

/** Agrega el producto a la lista de cotización, o lo quita si ya estaba. */
@Component({
  selector: 'app-agregar-lista',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
  template: `
    <button type="button" [class.puesto]="puesto" [attr.aria-pressed]="puesto"
      [attr.aria-label]="(puesto ? 'En mi lista' : texto) + ': ' + producto.nombre" (click)="alternar()">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
        <path [attr.d]="puesto ? 'M4 12.5l5.5 5.5L20 7' : 'M12 5v14M5 12h14'" />
      </svg>
      {{ puesto ? 'En mi lista' : texto }}
    </button>
  `,
  styles: `
    :host { display: block; }
    button { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 44px; padding: 8px 12px; border: 2px solid var(--negro); border-radius: 6px; background: #fff; font-weight: 700; line-height: 1.2; cursor: pointer; }
    button:hover { border-color: var(--tinta, var(--negro)); }
    button.puesto { background: var(--negro); color: #fff; }
    svg { flex: none; }
  `,
})
export class AgregarListaComponent {
  private lista = inject(ListaService);
  @Input({ required: true }) producto!: Producto;
  @Input() texto = 'Agregar';

  get puesto(): boolean {
    return this.lista.tiene(this.producto.id);
  }

  alternar() {
    if (this.puesto) this.lista.quitar(this.producto.id);
    else this.lista.agregar(this.producto);
  }
}
