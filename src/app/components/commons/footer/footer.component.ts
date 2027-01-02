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

  get telefono() {
    return this.catalogo.telefono;
  }
}
