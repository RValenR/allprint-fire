import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { OfertaService } from '../../services/oferta.service';
import { CotizarComponent } from '../cotizar/cotizar.component';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [DatePipe, RouterLink, CotizarComponent],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.css',
})
export class ContactComponent implements OnInit {
  private ofertas = inject(OfertaService);
  oferta: any = null;
  loading = true;

  ngOnInit(): void {
    this.ofertas.getOfertaDestacada().subscribe({
      next: (oferta) => {
        this.oferta = oferta;
        this.loading = false;
      },
      error: () => (this.loading = false),
    });
  }
}
