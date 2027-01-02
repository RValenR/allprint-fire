import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { CatalogoService } from '../../services/catalogo.service';
import { ClicsService } from '../../services/clics.service';

/** Botón verde que abre WhatsApp con el mensaje ya escrito. */
@Component({
  selector: 'app-cotizar',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: true,
  template: `
    <a class="boton-wa" [class.ancho]="ancho" [href]="enlace" (click)="contar()" target="_blank" rel="noopener">
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 21l1.7-5A8.5 8.5 0 1 1 8 19.3z" /><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5" />
      </svg>
      <span>{{ texto }}</span>
    </a>
  `,
  styles: `:host { display: inline-block; max-width: 100%; } :host(.ancho) { display: block; }`,
  host: { '[class.ancho]': 'ancho' },
})
export class CotizarComponent {
  @Input() texto = 'Cotizar por WhatsApp';
  @Input() producto?: string;
  /** Para saber qué productos se consultan más. */
  @Input() productoId?: number;
  /** El mensaje completo de la lista. */
  @Input() mensaje?: string;
  @Input() productosDeLaLista: number[] = [];
  @Input() ancho = false;

  private clics = inject(ClicsService);

  constructor(private catalogo: CatalogoService) {}

  contar() {
    if (this.mensaje) this.clics.contar('lista', this.productosDeLaLista);
    else if (this.productoId) this.clics.contar('producto', [this.productoId]);
    else this.clics.contar('consulta');
  }

  get enlace(): string {
    if (this.mensaje) return this.catalogo.whatsapp(this.mensaje);
    if (this.producto) return this.catalogo.whatsapp(`Hola AllPrint, quiero cotizar: ${this.producto}. Cantidad: `);
    return this.catalogo.consulta;
  }
}
