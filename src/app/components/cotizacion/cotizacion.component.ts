import { ChangeDetectionStrategy, Component, ElementRef, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogoService } from '../../services/catalogo.service';
import { ClicsService } from '../../services/clics.service';
import { ListaService, NOTA_MAXIMA } from '../../services/lista.service';
import { LARGO_MAXIMO } from '../../services/mensaje-cotizacion';
import { CotizarComponent } from '../cotizar/cotizar.component';

/** La lista de productos que se envía en un solo mensaje de WhatsApp. */
@Component({
  selector: 'app-cotizacion',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [FormsModule, RouterLink, CotizarComponent],
  templateUrl: './cotizacion.component.html',
  styleUrl: './cotizacion.component.css'
})
export class CotizacionComponent {
  lista = inject(ListaService);
  catalogo = inject(CatalogoService);
  private clics = inject(ClicsService);
  private elemento: HTMLElement = inject(ElementRef).nativeElement;
  notaMaxima = NOTA_MAXIMA;
  textoCopiar = 'Copiar el mensaje';

  get productos(): number[] {
    return this.lista.lineas.filter((l) => !l.retirado).map((l) => l.item.id);
  }

  get muyLargo(): boolean {
    return encodeURIComponent(this.lista.mensaje).length > LARGO_MAXIMO;
  }

  /** Deja solo números, hasta 99999. Vacío quiere decir "por definir". */
  ponerCantidad(id: number, campo: HTMLInputElement) {
    const cantidad = Number(campo.value.replace(/\D/g, '').slice(0, 5)) || null;
    campo.value = cantidad ? String(cantidad) : '';
    this.lista.cambiar(id, { cantidad });
  }

  quitar(id: number) {
    this.lista.quitar(id);
    this.enfocarTitulo();
  }

  vaciar() {
    this.lista.vaciar();
    this.enfocarTitulo();
  }

  deshacer() {
    this.lista.deshacer();
    this.enfocarTitulo();
  }

  async copiar() {
    try {
      await navigator.clipboard.writeText(this.lista.mensaje);
      this.textoCopiar = 'Mensaje copiado';
      this.clics.contar('copiar-lista', this.productos);
    } catch {
      this.textoCopiar = 'No se pudo copiar';
    }
    setTimeout(() => (this.textoCopiar = 'Copiar el mensaje'), 2500);
  }

  // El botón pulsado desaparece: el foco pasa al título para no perderse
  private enfocarTitulo() {
    this.elemento.querySelector('h1')?.focus({ preventScroll: true });
  }
}
