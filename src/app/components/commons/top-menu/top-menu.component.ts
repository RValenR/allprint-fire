import { isPlatformBrowser } from '@angular/common';
import { Component, HostListener, OnInit, PLATFORM_ID, inject } from '@angular/core';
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
  private enNavegador = isPlatformBrowser(inject(PLATFORM_ID));
  mapa = inject(CatalogoService).parametros['maps_ubicacion'];
  abierto = false;
  hayOferta = false;

  ngOnInit() {
    // "Ofertas" solo aparece en el menú cuando hay una vigente
    if (!this.enNavegador) return;
    this.ofertas.getOfertaDestacada().subscribe({
      next: (oferta) => (this.hayOferta = !!oferta),
      error: () => (this.hayOferta = false),
    });
  }

  @HostListener('document:keydown.escape')
  cerrar() {
    this.abierto = false;
  }
}
