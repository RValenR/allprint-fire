import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogoService } from '../../../services/catalogo.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  datos = inject(CatalogoService).parametros;
  anio = new Date().getFullYear();

  /** 593985081616 se muestra como 098 508 1616 */
  get telefono(): string {
    return (this.datos['whatsapp_numero'] ?? '')
      .replace(/^593/, '0')
      .replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
  }
}
