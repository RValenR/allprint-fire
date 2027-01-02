import { ChangeDetectionStrategy, Component, HostListener, OnInit, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ListaService } from '../../../services/lista.service';
import { OfertaService } from '../../../services/oferta.service';

@Component({
  selector: 'app-top-menu',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './top-menu.component.html',
  styleUrl: './top-menu.component.css'
})
export class TopMenuComponent implements OnInit {
  private ofertas = inject(OfertaService);
  lista = inject(ListaService);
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
