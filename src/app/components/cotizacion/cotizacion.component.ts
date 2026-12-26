import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CotizarComponent } from '../cotizar/cotizar.component';

@Component({
  selector: 'app-cotizacion',
  standalone: true,
  imports: [FormsModule, CotizarComponent],
  templateUrl: './cotizacion.component.html',
  styleUrl: './cotizacion.component.css',
})
export class CotizacionComponent {
  datos = { producto: '', cantidad: '', fecha: '', detalle: '', nombre: '' };

  /** Arma el mensaje de WhatsApp solo con lo que la persona llenó. */
  get mensaje(): string {
    const lineas = [
      ['Producto', this.datos.producto],
      ['Cantidad', this.datos.cantidad],
      ['Fecha', this.datos.fecha],
      ['Detalles', this.datos.detalle],
      ['Mi nombre', this.datos.nombre],
    ]
      .filter(([, valor]) => valor.trim())
      .map(([campo, valor]) => `${campo}: ${valor.trim()}`);
    return ['Hola AllPrint, quiero cotizar.', ...lineas].join('\n');
  }
}
