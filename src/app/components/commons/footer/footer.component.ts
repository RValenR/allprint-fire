import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CatalogoService } from '../../../services/catalogo.service';
import { ClicsService } from '../../../services/clics.service';

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {
  private catalogo = inject(CatalogoService);
  clics = inject(ClicsService);
  anio = new Date().getFullYear();

  get datos() {
    return this.catalogo.parametros;
  }

  /** 593985081616 se muestra como 098 508 1616 */
  get telefono(): string {
    return (this.datos['whatsapp_numero'] ?? '')
      .replace(/^593/, '0')
      .replace(/^(\d{3})(\d{3})(\d+)$/, '$1 $2 $3');
  }
}
