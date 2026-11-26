// ======================================================
// main.ts  →  arranca la app Angular (standalone, sin AppModule)
// ======================================================
import { bootstrapApplication } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsCO from '@angular/common/locales/es-CO';
import { AppComponent } from './app/app.component';

// Formato colombiano para la moneda: $ 240.000
registerLocaleData(localeEsCO);

bootstrapApplication(AppComponent, {
  providers: [
    provideHttpClient(),                        // habilita HttpClient (peticiones a la API)
    { provide: LOCALE_ID, useValue: 'es-CO' },  // pipes de moneda y números en español (Colombia)
  ],
}).catch(console.error);
