# AllPrint en Cloudflare

La web, los datos y la base están juntos en un solo proyecto de Cloudflare llamado `allprint`.
Reemplaza a Hostinger (web y base MySQL) y a Vercel (`allprint-backend`).

- `worker/index.js`: entrega los datos en `/api` y abre los productos nuevos.
- `base/allprint.sql`: los datos, ya convertidos. No incluye la tabla `usuarios`.
- `wrangler.jsonc`: la configuración de Cloudflare.

## Parte 1. Publicar en una dirección de prueba

La web actual no cambia con estos pasos. Abre **Símbolo del sistema** (no PowerShell) y
ejecuta los comandos de uno en uno.

1. Comprueba que tienes Node 22.19 o más nuevo. Si no, instala la versión LTS de https://nodejs.org

   ```
   node -v
   ```

2. Entra en la carpeta e instala lo necesario:

   ```
   cd C:\Users\User\Documents\PROYECTOS\Allprint-project\allprint-cloudflare
   npm install
   ```

3. Conecta tu cuenta. Se abre el navegador: inicia sesión y pulsa **Allow**.
   Después crea la base:

   ```
   npx wrangler login
   npx wrangler d1 create allprint --location enam --binding DB --update-config
   ```

4. Carga los datos. Si pregunta si quieres continuar, responde `y`:

   ```
   npm run base:cargar
   ```

5. Publica. La primera vez te pide elegir un nombre para tu dirección `workers.dev`:

   ```
   npm run publicar
   ```

Al final aparece la dirección, parecida a `https://allprint.TU-NOMBRE.workers.dev`.
Google no la muestra, porque está marcada como dirección de prueba.

**Qué revisar:** la portada, los 60 productos, el buscador, un mensaje de WhatsApp y la web en el celular.

## Corregir la ortografía de los productos

`npm run textos:corregir` corrige nombres y descripciones en la base real, y `npm run textos:volver` regresa a los de antes.
Después hace falta `npm run publicar`, para que Google también lea los textos nuevos.
Si alguna vez se usa `npm run base:cargar`, hay que volver a corregirlos.

## Ver los clics en WhatsApp

`npm run clics` muestra los últimos 30 días, por botón y por producto. También está en Cloudflare: **D1** > `allprint` >
tablas `clics` y `clics_productos`. Se cuentan totales por día, sin datos de las personas.

- `producto`: "Cotizar solo este". `lista`: la lista enviada. `copiar-lista`: el mensaje copiado. `consulta`: los demás botones.
- Las tablas las crea `npm run publicar`. Los clics en la dirección `workers.dev` no se cuentan.

## Google

- El mapa `sitemap.xml` y las páginas de las categorías se crean en cada `npm run publicar`.
- El texto de cada categoría y los datos del negocio están en `src/app/datos/contenido.ts`.
- Para que `www` pase a la dirección sin `www`: en Cloudflare, `allprintecuador.com` > Rules > Redirect Rules,
  plantilla "Redirect from WWW to root".

## Cambiar productos

En https://dash.cloudflare.com abre **D1**, elige `allprint` y entra en la tabla `productos`.
El cambio se ve en la web como mucho un minuto después, sin publicar de nuevo.

Mientras el dominio siga en Hostinger, la web real lee la base de Hostinger: cambia los productos en los dos sitios.

`npm run base:cargar` **reemplaza todo** lo que haya en la base de Cloudflare. Úsalo solo para empezar
o para volver a cargar una copia nueva de phpMyAdmin, después de convertirla:

```
node scripts/convertir-base.mjs ..\u944555991_allprint_db.sql
```

## Parte 2. Pasar el dominio

Solo cuando la dirección de prueba esté revisada. El dominio es del tío de Rafael y sigue
registrado en su cuenta de Hostinger: aquí solo se cambian los servidores DNS.

Hoy la web pasa por la CDN de Hostinger, que deja de funcionar con servidores DNS de fuera.
Por eso se apaga primero. Hasta el paso 5 la web sigue saliendo de Hostinger.

1. **Apagar la CDN.** En Hostinger: Sitios web → `allprintecuador.com` → Rendimiento → CDN → **Desactivar**.
   Después de unos minutos, comprueba que https://allprintecuador.com abre bien.
2. **Corregir los registros DNS en Cloudflare.** En `allprintecuador.com` → DNS → Records:
   - Borra los dos A y los dos AAAA de `allprintecuador.com`, y el CNAME de `www`.
   - Agrega dos registros tipo A, uno con el nombre `@` y otro con `www`, los dos con la IP del plan
     de Hostinger y en **DNS only** (nube gris).
   - Pon `ftp` en **DNS only**. Deja el TXT como está.
3. **Cambiar los servidores DNS**, en la cuenta de Hostinger donde está el dominio:
   Dominios → `allprintecuador.com` → DNS / Nameservers → Cambiar nameservers.
   Los nuevos son `christian.ns.cloudflare.com` y `zainab.ns.cloudflare.com`.
4. **Esperar** a que en Cloudflare el dominio aparezca como **Active** y, en SSL/TLS → Edge Certificates,
   el certificado también aparezca como **Active**. Cada cosa puede tardar hasta 24 horas.
5. **Pasar la web a Cloudflare:**
   - En Workers & Pages → `allprint` → Settings → Domains & Routes → Add → **Route**, agrega
     `allprintecuador.com/*` y después `www.allprintecuador.com/*`.
   - En DNS → Records, cambia `@` y `www` a **Proxied** (nube naranja).

### Volver atrás

Mientras el hosting de Hostinger siga activo:

- **Si falla algo después del paso 5:** vuelve a poner `@` y `www` en **DNS only**. La web sale otra vez
  de Hostinger en unos minutos.
- **Para deshacer todo:** en la pantalla del paso 3, vuelve a poner `ns1.dns-parking.com` y
  `ns2.dns-parking.com`. Puede tardar hasta 24 horas.

## Parte 3. Antes de cancelar el hosting

El hosting se cancela al pedir el reembolso, y con él se borran la web, los archivos y las bases.
Hazlo solo cuando se cumpla todo esto:

- `https://allprintecuador.com` y `https://www.allprintecuador.com` abren desde Cloudflare.
- `https://allprintecuador.com/api/catalogo` muestra los productos.
- Hay una copia de los archivos y de las dos bases de Hostinger.
- El dominio sigue en la cuenta del tío. **El dominio no se cancela.**
