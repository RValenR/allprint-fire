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

1. **Rafael, en Cloudflare:** agrega el dominio `allprintecuador.com` con el plan Free. Cloudflare copia
   los registros DNS actuales. Compáralos con los de Hostinger y deja `allprintecuador.com` y `www`
   en **DNS only** (nube gris). Copia los dos servidores DNS que te da Cloudflare.
2. **El tío, en su cuenta de Hostinger** (o Rafael, si tiene acceso a ese dominio):
   1. Dominios → `allprintecuador.com` → **DNS / Nameservers**.
   2. Si DNSSEC está activo, desactívalo primero.
   3. **Cambiar nameservers** → escribe los dos de Cloudflare → **Guardar**.
3. **Esperar** a que Cloudflare marque el dominio como **Active**. Puede tardar hasta 24 horas.
   Mientras tanto la web sigue abriendo desde Hostinger.
4. **Rafael, en Cloudflare:** en los registros DNS del dominio borra los de tipo A, AAAA o CNAME de
   `allprintecuador.com` y `www`. Enseguida, en Workers & Pages → `allprint` → Settings →
   Domains & Routes → Add → **Custom Domain**, agrega `allprintecuador.com` y luego
   `www.allprintecuador.com`. Puede haber unos minutos de corte: hazlo de noche.

### Volver atrás

Mientras el hosting de Hostinger siga activo, se puede deshacer:

- En la misma pantalla de Hostinger, elige los servidores DNS de Hostinger, o escribe
  `ns1.dns-parking.com` y `ns2.dns-parking.com`, y guarda. Puede tardar hasta 24 horas.

## Parte 3. Antes de cancelar el hosting

El hosting se cancela al pedir el reembolso, y con él se borran la web, los archivos y las bases.
Hazlo solo cuando se cumpla todo esto:

- `https://allprintecuador.com` y `https://www.allprintecuador.com` abren desde Cloudflare.
- `https://allprintecuador.com/api/catalogo` muestra los productos.
- Hay una copia de los archivos y de las dos bases de Hostinger.
- El dominio sigue en la cuenta del tío. **El dominio no se cancela.**
