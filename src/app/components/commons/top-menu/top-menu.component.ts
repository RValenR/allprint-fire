import { Component, HostListener, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogoService } from '../../../services/catalogo.service';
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
  mapa = inject(CatalogoService).parametros['maps_ubicacion'];
  abierto = false;
  hayOferta = false;

  ngOnInit() {
    // "Ofertas" solo aparece en el menú cuando hay una vigente
    this.ofertas.getOfertaDestacada().subscribe((oferta) => (this.hayOferta = !!oferta));
  }

  @HostListener('document:keydown.escape')
  cerrar() {
    this.abierto = false;
  }
}
