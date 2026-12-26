import { Component, inject } from '@angular/core';
import { CatalogoService } from '../../services/catalogo.service';

@Component({
  selector: 'app-whatsapp-button',
  standalone: true,
  templateUrl: './whatsapp-button.component.html',
  styleUrl: './whatsapp-button.component.css',
})
export class WhatsappButtonComponent {
  private datos = inject(CatalogoService).parametros;
  enlace = `https://wa.me/${this.datos['whatsapp_numero']}?text=${encodeURIComponent(
    this.datos['whatsapp_mensaje'] || 'Hola AllPrint, quiero cotizar.',
  )}`;
}
