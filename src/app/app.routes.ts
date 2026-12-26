import { Routes } from '@angular/router';
import { ContactComponent } from './components/contact/contact.component';
import { CotizacionComponent } from './components/cotizacion/cotizacion.component';
import { MainComponent } from './components/main/main.component';
import { OurInfoComponent } from './components/our-info/our-info.component';
import { ProductsComponent } from './components/products/products.component';
import { ProductDetailComponent } from './product-detail/product-detail.component';

export const routes: Routes = [
  { path: '', component: MainComponent, title: 'AllPrint | Imprenta digital en Quito' },
  { path: 'quienes-somos', component: OurInfoComponent, title: 'Quiénes somos | AllPrint' },
  { path: 'contactanos', component: ContactComponent, title: 'Ofertas | AllPrint' },
  { path: 'productos', component: ProductsComponent, title: 'Productos | AllPrint, imprenta en Quito' },
  { path: 'cotizacion', component: CotizacionComponent, title: 'Mi lista para cotizar | AllPrint' },
  { path: 'producto/:id', component: ProductDetailComponent }, // pone su propio título
];
