import { Component, Input } from '@angular/core';
import { CatalogoService } from '../../services/catalogo.service';

/** Botón verde que abre WhatsApp con el mensaje ya escrito. */
@Component({
  selector: 'app-cotizar',
  standalone: true,
  template: `
    <a class="boton-wa" [class.ancho]="ancho" [href]="enlace" target="_blank" rel="noopener">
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
  @Input() mensaje?: string;
  @Input() ancho = false;

  constructor(private catalogo: CatalogoService) {}

  get enlace(): string {
    const p = this.catalogo.parametros;
    const mensaje =
      this.mensaje ??
      (this.producto
        ? `Hola AllPrint, quiero cotizar: ${this.producto}. Cantidad: `
        : p['whatsapp_mensaje'] || 'Hola AllPrint, quiero cotizar.');
    return `https://wa.me/${p['whatsapp_numero']}?text=${encodeURIComponent(mensaje)}`;
  }
}
