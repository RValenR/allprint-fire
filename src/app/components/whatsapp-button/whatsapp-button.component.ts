import { Component, inject } from '@angular/core';
import { CatalogoService } from '../../services/catalogo.service';

@Component({
  selector: 'app-whatsapp-button',
  standalone: true,
  templateUrl: './whatsapp-button.component.html',
  styleUrl: './whatsapp-button.component.css',
})
export class WhatsappButtonComponent {
  private catalogo = inject(CatalogoService);

  get enlace(): string {
    const p = this.catalogo.parametros;
    const mensaje = p['whatsapp_mensaje'] || 'Hola AllPrint, quiero cotizar.';
    return `https://wa.me/${p['whatsapp_numero']}?text=${encodeURIComponent(mensaje)}`;
  }
}
