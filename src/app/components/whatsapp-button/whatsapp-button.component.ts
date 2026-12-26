import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogoService } from '../../services/catalogo.service';
import { ListaService } from '../../services/lista.service';

@Component({
  selector: 'app-whatsapp-button',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './whatsapp-button.component.html',
  styleUrl: './whatsapp-button.component.css',
})
export class WhatsappButtonComponent {
  lista = inject(ListaService);
  private router = inject(Router);
  private catalogo = inject(CatalogoService);

  get enLista(): boolean {
    return this.router.url.startsWith('/cotizacion');
  }

  get enlace(): string {
    const p = this.catalogo.parametros;
    const mensaje = p['whatsapp_mensaje'] || 'Hola AllPrint, quiero cotizar.';
    return `https://wa.me/${p['whatsapp_numero']}?text=${encodeURIComponent(mensaje)}`;
  }
}
