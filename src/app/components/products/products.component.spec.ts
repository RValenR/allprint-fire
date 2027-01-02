import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteReuseStrategy, Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { MismaPagina, routes } from '../../app.routes';

import { ProductsComponent } from './products.component';

describe('ProductsComponent', () => {
  let component: ProductsComponent;
  let fixture: ComponentFixture<ProductsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductsComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(ProductsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

describe('Las páginas de categoría', () => {
  const canonica = () => document.getElementById('canonica')?.getAttribute('href');

  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideRouter(routes),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: RouteReuseStrategy, useClass: MismaPagina },
      ],
    }),
  );

  it('muestran solo sus productos, con su propio título y dirección', async () => {
    const pagina = await RouterTestingHarness.create();
    const c = await pagina.navigateByUrl('/categoria/adhesivos-10', ProductsComponent);
    expect(c.productos.length).toBeGreaterThan(1);
    expect(c.productos.every((p) => p.categoria_id === 10)).toBeTrue();
    expect(document.title).toContain('Adhesivos en Quito');
    expect(canonica()).toBe('https://allprintecuador.com/categoria/adhesivos-10/');
  });

  it('con un solo producto señalan la página del producto', async () => {
    const pagina = await RouterTestingHarness.create();
    await pagina.navigateByUrl('/categoria/sellos-de-caucho-9');
    expect(canonica()).toBe('https://allprintecuador.com/producto/10/');
  });

  it('reciben los enlaces de antes', async () => {
    const pagina = await RouterTestingHarness.create();
    await pagina.navigateByUrl('/productos?categoria=10');
    await pagina.fixture.whenStable();
    expect(TestBed.inject(Router).url).toBe('/categoria/adhesivos-10');
  });

  it('no vuelven a crear la página al cambiar de filtro', async () => {
    const pagina = await RouterTestingHarness.create();
    const antes = await pagina.navigateByUrl('/categoria/adhesivos-10', ProductsComponent);
    const despues = await pagina.navigateByUrl('/productos?grupo=regalos', ProductsComponent);
    expect(despues).toBe(antes);
    expect(despues.grupo).toBe('regalos');
    expect(despues.categoria).toBeNull();
    expect(canonica()).toBe('https://allprintecuador.com/productos/');
  });
});
