import { Component, HostListener, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogoService } from '../../../services/catalogo.service';
import { ListaService } from '../../../services/lista.service';
import { OfertaService } from '../../../services/oferta.service';
import { CotizarComponent } from '../../cotizar/cotizar.component';

@Component({
  selector: 'app-top-menu',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CotizarComponent],
  templateUrl: './top-menu.component.html',
  styleUrl: './top-menu.component.css',
})
export class TopMenuComponent implements OnInit {
  private ofertas = inject(OfertaService);
  private catalogo = inject(CatalogoService);
  lista = inject(ListaService);
  abierto = false;
  hayOferta = false;

  get mapa() {
    return this.catalogo.parametros['maps_ubicacion'];
  }

  ngOnInit() {
    // "Ofertas" solo aparece en el menú cuando hay una vigente
    this.ofertas.getOfertaDestacada().subscribe((oferta) => (this.hayOferta = !!oferta));
  }

  @HostListener('document:keydown.escape')
  cerrar() {
    this.abierto = false;
  }
}
