import { Component, NgZone, afterNextRender, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { FooterComponent } from './components/commons/footer/footer.component';
import { TopMenuComponent } from './components/commons/top-menu/top-menu.component';
import { WhatsappButtonComponent } from './components/whatsapp-button/whatsapp-button.component';
import { CatalogoService } from './services/catalogo.service';
import { ListaService } from './services/lista.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, TopMenuComponent, FooterComponent, WhatsappButtonComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  title = 'allprint-fire';

  constructor() {
    // La página abre con los productos guardados y después pide los de la base
    const catalogo = inject(CatalogoService);
    const zona = inject(NgZone);
    const lista = inject(ListaService);
    afterNextRender(() =>
      zona.run(() => {
        lista.cargar();
        catalogo.actualizar();
      }),
    );
  }
}
