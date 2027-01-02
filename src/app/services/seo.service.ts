import { DOCUMENT, Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRouteSnapshot, RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { NEGOCIO } from '../datos/contenido';
import { WEB, rutaFinal } from '../datos/enlaces';

export interface Pagina {
  titulo: string;
  descripcion?: string;
  /** Dirección principal de la página. Sin ella no se declara ninguna. */
  ruta?: string;
  imagen?: string;
  datos?: object; // datos estructurados de schema.org
  ocultar?: boolean; // no mostrar en Google
}

export const DESCRIPCION =
  'Imprenta digital en Quito: facturas y retenciones autorizadas por el SRI, adhesivos, sellos, carnets, roll ups y artículos personalizados. Cotiza por WhatsApp.';
const IMAGEN = `${WEB}/assets/compartir.jpg`;

/** Lo que Google y WhatsApp leen de cada página. */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private title = inject(Title);
  private meta = inject(Meta);
  private documento = inject(DOCUMENT);

  poner(p: Pagina) {
    const descripcion = p.descripcion || DESCRIPCION;
    const url = p.ruta ? WEB + rutaFinal(p.ruta) : null;
    this.title.setTitle(p.titulo);
    this.meta.updateTag({ name: 'description', content: descripcion });
    this.meta.updateTag({ property: 'og:title', content: p.titulo });
    this.meta.updateTag({ property: 'og:description', content: descripcion });
    this.meta.updateTag({ property: 'og:image', content: p.imagen ?? IMAGEN });
    this.meta.updateTag({ property: 'og:url', content: url ?? `${WEB}/` });

    if (p.ocultar) this.meta.updateTag({ name: 'robots', content: 'noindex' });
    else this.meta.removeTag('name="robots"');

    const canonica = this.elemento('link', 'canonica', !!url);
    canonica?.setAttribute('rel', 'canonical');
    canonica?.setAttribute('href', url!);

    const datos = this.elemento('script', 'datos-google', !!p.datos);
    datos?.setAttribute('type', 'application/ld+json');
    // "<" va escapado para que un nombre de la base no pueda cerrar la etiqueta
    if (datos) datos.textContent = JSON.stringify(p.datos).replace(/</g, '\\u003c');
  }

  /** El camino hasta la página, que Google muestra en lugar de la dirección. */
  camino(pasos: { nombre: string; ruta: string }[]): object {
    return {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [{ nombre: 'Inicio', ruta: '/' }, ...pasos].map((p, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: p.nombre,
        item: WEB + rutaFinal(p.ruta),
      })),
    };
  }

  private elemento(etiqueta: string, id: string, hace_falta: boolean): HTMLElement | null {
    let e = this.documento.getElementById(id);
    if (!hace_falta) {
      e?.remove();
      return null;
    }
    if (!e) {
      e = this.documento.createElement(etiqueta);
      e.id = id;
      this.documento.head.appendChild(e);
    }
    return e;
  }
}

/** Las páginas con título en app.routes.ts. Productos y categorías ponen los suyos. */
@Injectable({ providedIn: 'root' })
export class SeoDeRutas extends TitleStrategy {
  private seo = inject(SeoService);

  override updateTitle(estado: RouterStateSnapshot) {
    const titulo = this.buildTitle(estado);
    if (!titulo) return;
    let ruta: ActivatedRouteSnapshot = estado.root;
    while (ruta.firstChild) ruta = ruta.firstChild;
    this.seo.poner({
      titulo,
      descripcion: ruta.data['descripcion'],
      ruta: estado.url.split(/[?#]/)[0],
      ocultar: ruta.data['ocultar'],
      datos: ruta.data['negocio'] ? NEGOCIO : undefined,
    });
  }
}
