import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig } from '@angular/core';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { RouteReuseStrategy, TitleStrategy, provideRouter, withInMemoryScrolling } from '@angular/router';
import { MismaPagina, routes } from './app.routes';
import { SeoDeRutas } from './services/seo.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled' })),
    { provide: RouteReuseStrategy, useClass: MismaPagina },
    { provide: TitleStrategy, useExisting: SeoDeRutas },
    provideClientHydration(withNoIncrementalHydration()),
    provideHttpClient(),
  ],
};
