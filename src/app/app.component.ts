import { ChangeDetectionStrategy, Component, ElementRef, NgZone, ViewChild, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { FooterComponent } from './components/commons/footer/footer.component';
import { TopMenuComponent } from './components/commons/top-menu/top-menu.component';
import { WhatsappButtonComponent } from './components/whatsapp-button/whatsapp-button.component';
import { CatalogoService } from './services/catalogo.service';
import { ListaService } from './services/lista.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [RouterOutlet, TopMenuComponent, FooterComponent, WhatsappButtonComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'allprint-fire';
  @ViewChild('contenido') private contenido!: ElementRef<HTMLElement>;

  constructor() {
    // La página abre con los productos guardados y después pide los de la base
    const catalogo = inject(CatalogoService);
    const zona = inject(NgZone);
    const lista = inject(ListaService);
    this.enfocarAlCambiarDePagina(inject(Router));
    afterNextRender(() =>
      zona.run(() => {
        lista.cargar();
        catalogo.actualizar();
      }),
    );
  }

  irAlContenido(evento: Event) {
    evento.preventDefault();
    this.contenido.nativeElement.focus();
  }

  /** Quien usa lector de pantalla o teclado empieza en la página nueva, no en el menú. */
  private enfocarAlCambiarDePagina(router: Router) {
    let anterior: string | null = null;
    router.events.pipe(takeUntilDestroyed()).subscribe((evento) => {
      if (!(evento instanceof NavigationEnd)) return;
      // Las categorías son un filtro del catálogo: al elegir una, el foco se queda donde está
      const pagina = evento.urlAfterRedirects.split(/[?#]/)[0].replace(/^\/categoria\/.*/, '/productos');
      if (anterior !== null && pagina !== anterior) {
        this.contenido.nativeElement.focus({ preventScroll: true });
      }
      anterior = pagina;
    });
  }
}
