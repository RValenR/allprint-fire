import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CatalogoService } from '../../services/catalogo.service';
import { ClicsService } from '../../services/clics.service';
import { ListaService } from '../../services/lista.service';

@Component({
  selector: 'app-whatsapp-button',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink],
  templateUrl: './whatsapp-button.component.html',
  styleUrl: './whatsapp-button.component.css'
})
export class WhatsappButtonComponent {
  lista = inject(ListaService);
  private router = inject(Router);
  catalogo = inject(CatalogoService);
  clics = inject(ClicsService);

  get enLista(): boolean {
    return this.router.url.startsWith('/cotizacion');
  }
}
