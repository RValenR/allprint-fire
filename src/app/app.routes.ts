import { BaseRouteReuseStrategy, ActivatedRouteSnapshot, Routes } from '@angular/router';
import { ContactComponent } from './components/contact/contact.component';
import { CotizacionComponent } from './components/cotizacion/cotizacion.component';
import { MainComponent } from './components/main/main.component';
import { OurInfoComponent } from './components/our-info/our-info.component';
import { ProductsComponent } from './components/products/products.component';
import { UbicanosComponent } from './components/ubicanos/ubicanos.component';
import { ProductDetailComponent } from './product-detail/product-detail.component';

export const routes: Routes = [
  { path: '', component: MainComponent, title: 'AllPrint | Imprenta digital en Quito', data: { negocio: true } },
  { path: 'quienes-somos', component: OurInfoComponent, title: 'Quiénes somos | AllPrint', data: { descripcion: 'AllPrint es una imprenta digital en Quito con equipos propios: impresión bajo demanda, sin tercerizar, con entrega a domicilio y envíos a todo el país.' } },
  { path: 'contactanos', component: ContactComponent, title: 'Ofertas | AllPrint' },
  { path: 'ubicanos', component: UbicanosComponent, title: 'Ubícanos | AllPrint', data: { descripcion: 'Dirección, horario y contacto de AllPrint, imprenta digital en Quito con entrega a domicilio y envíos a todo el país.' } },
  { path: 'productos', component: ProductsComponent },
  { path: 'categoria/:slug', component: ProductsComponent },
  { path: 'cotizacion', component: CotizacionComponent, title: 'Mi lista para cotizar | AllPrint', data: { ocultar: true } },
  { path: 'producto/:id', component: ProductDetailComponent },
  // Productos, categorías y detalle ponen su propio título
];

/** Pasar de /productos a una categoría es cambiar un filtro: la página no se vuelve a crear. */
export class MismaPagina extends BaseRouteReuseStrategy {
  override shouldReuseRoute(futura: ActivatedRouteSnapshot, actual: ActivatedRouteSnapshot): boolean {
    const esCatalogo = (r: ActivatedRouteSnapshot) => r.routeConfig?.component === ProductsComponent;
    return super.shouldReuseRoute(futura, actual) || (esCatalogo(futura) && esCatalogo(actual));
  }
}
