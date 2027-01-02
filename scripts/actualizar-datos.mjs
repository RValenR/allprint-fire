// Descarga los productos, categorías y datos de contacto, y los guarda
// dentro de la web. Se ejecuta solo antes de cada "npm run build".
// Si el servidor no responde, la web se compila con los últimos datos guardados.
import { readFile, writeFile } from 'node:fs/promises';
import { conNombreCorregido, productoCorregido } from '../src/app/datos/contenido.ts';
import { WEB, rutaCategoria, rutaFinal } from '../src/app/datos/enlaces.ts';

// Primero la web publicada en Cloudflare. Vercel solo hace falta hasta que se mude el dominio.
const APIS = ['https://allprintecuador.com/api', 'https://allprint-backend.vercel.app/api'];
const ARCHIVO = new URL('../src/app/datos/catalogo.json', import.meta.url);
const RUTAS = new URL('../rutas.txt', import.meta.url);
const MAPA = new URL('../src/servidor/sitemap.xml', import.meta.url);

async function pedirCatalogo() {
  let fallo;
  for (const api of APIS) {
    try {
      const respuesta = await fetch(`${api}/catalogo`, { signal: AbortSignal.timeout(20000) });
      if (!respuesta.ok) throw new Error(`${api} respondió ${respuesta.status}`);
      return await respuesta.json();
    } catch (error) {
      fallo = error;
    }
  }
  throw fallo;
}

try {
  const { categorias: deLaBase, parametros, productos: productosDeLaBase } = await pedirCatalogo();
  const categorias = deLaBase.map(conNombreCorregido);
  const productos = productosDeLaBase.map(productoCorregido);
  if (!categorias.length || !productos.length) throw new Error('el servidor no devolvió productos');

  for (const producto of productos) producto.url = (producto.url ?? '').trim();
  await writeFile(ARCHIVO, JSON.stringify({ parametros, categorias, productos }, null, 1) + '\n');
  // "nuevo" y "nueva" son las páginas que abren lo que se creó después de compilar
  const deProductos = productos.map((p) => `/producto/${p.id}`);
  const rutas = ['/producto/nuevo', ...deProductos, '/categoria/nueva', ...categorias.map(rutaCategoria)];
  await writeFile(RUTAS, rutas.join('\n') + '\n');

  // El mapa que lee Google. Las categorías de un solo producto no van: cuenta la página del producto.
  const conVarios = categorias.filter((c) => productos.filter((p) => p.categoria_id === c.id).length > 1);
  const mapa = ['/', '/productos', ...conVarios.map(rutaCategoria), ...deProductos, '/quienes-somos'];
  await writeFile(
    MAPA,
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
      mapa.map((ruta) => `  <url><loc>${WEB}${rutaFinal(ruta)}</loc></url>\n`).join('') +
      '</urlset>\n',
  );
  console.log(`Datos actualizados: ${productos.length} productos en ${categorias.length} categorías.`);
} catch (error) {
  const guardado = JSON.parse(await readFile(ARCHIVO, 'utf8'));
  console.warn(`AVISO: no se pudieron actualizar los datos (${error.message}).`);
  console.warn(`Se usan los últimos guardados: ${guardado.productos.length} productos.`);
}
