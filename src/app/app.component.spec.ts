import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
  });

  it('dibuja la cabecera, el contenido y el pie', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const pagina = fixture.nativeElement as HTMLElement;
    expect(pagina.querySelector('app-top-menu')).toBeTruthy();
    expect(pagina.querySelector('router-outlet')).toBeTruthy();
    expect(pagina.querySelector('app-footer')).toBeTruthy();
  });
});
