import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CotizarComponent } from '../cotizar/cotizar.component';

@Component({
  selector: 'app-our-info',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [CotizarComponent],
  templateUrl: './our-info.component.html',
  styleUrl: './our-info.component.css'
})
export class OurInfoComponent {
  razones = ['Economía', 'Rapidez', 'Garantía', 'Horario extendido', 'Servicio a domicilio'];
}
