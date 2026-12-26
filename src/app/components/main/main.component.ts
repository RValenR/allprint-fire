import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CLIENTES, DESTACADOS } from '../../datos/contenido';
import { CatalogoService } from '../../services/catalogo.service';
import { CotizarComponent } from '../cotizar/cotizar.component';
import { TarjetaComponent } from '../tarjeta/tarjeta.component';

@Component({
  selector: 'app-main',
  standalone: true,
  imports: [RouterLink, CotizarComponent, TarjetaComponent],
  templateUrl: './main.component.html',
  styleUrl: './main.component.css',
})
export class MainComponent {
  catalogo = inject(CatalogoService);
  clientes = CLIENTES;
  destacados = DESTACADOS.flatMap((d) => {
    const producto = this.catalogo.producto(d.id);
    return producto ? [{ ...d, producto }] : [];
  });
}
