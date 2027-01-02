import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NEGOCIO } from '../../datos/contenido';
import { UbicanosComponent } from './ubicanos.component';

describe('UbicanosComponent', () => {
  it('muestra la dirección y los enlaces al mapa y a WhatsApp', async () => {
    await TestBed.configureTestingModule({
      imports: [UbicanosComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    const fixture = TestBed.createComponent(UbicanosComponent);
    fixture.detectChanges();
    const pagina = fixture.nativeElement as HTMLElement;
    expect(pagina.textContent).toContain(NEGOCIO.address.streetAddress);
    expect(pagina.querySelector('a[href*="google.com/maps"]')).toBeTruthy();
    expect(pagina.querySelector('a[href*="wa.me"]')).toBeTruthy();
  });
});
