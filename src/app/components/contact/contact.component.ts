import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OfertaService } from '../../services/oferta.service';
import { CotizarComponent } from '../cotizar/cotizar.component';

@Component({
  selector: 'app-contact',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [DatePipe, RouterLink, CotizarComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css'
})
export class ContactComponent implements OnInit {
  private ofertas = inject(OfertaService);
  oferta: any = null;
  loading = true;

  ngOnInit(): void {
    this.ofertas.getOfertaDestacada().subscribe((oferta) => {
      this.oferta = oferta;
      this.loading = false;
    });
  }
}
