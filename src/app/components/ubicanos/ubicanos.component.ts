import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NEGOCIO } from '../../datos/contenido';
import { CatalogoService } from '../../services/catalogo.service';
import { ClicsService } from '../../services/clics.service';

/** Dirección, horario y contacto. La dirección es la misma que lee Google (NEGOCIO). */
@Component({
  selector: 'app-ubicanos',
  changeDetection: ChangeDetectionStrategy.Eager,
  templateUrl: './ubicanos.component.html',
  styleUrl: './ubicanos.component.css'
})
export class UbicanosComponent {
  catalogo = inject(CatalogoService);
  clics = inject(ClicsService);
  direccion = NEGOCIO.address;
}
