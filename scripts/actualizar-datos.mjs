// Descarga los productos, categorías y datos de contacto, y los guarda
// dentro de la web. Se ejecuta solo antes de cada "npm run build".
// Si el servidor no responde, la web se compila con los últimos datos guardados.
import { readFile, writeFile } from 'node:fs/promises';

// Primero la web publicada en Cloudflare. Vercel solo hace falta hasta que se mude el dominio.
const APIS = ['https://allprintecuador.com/api', 'https://allprint-backend.vercel.app/api'];
const ARCHIVO = new URL('../src/app/datos/catalogo.json', import.meta.url);
const RUTAS = new URL('../rutas.txt', import.meta.url);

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
  const { categorias, parametros, productos } = await pedirCatalogo();
  if (!categorias.length || !productos.length) throw new Error('el servidor no devolvió productos');

  for (const producto of productos) producto.url = (producto.url ?? '').trim();
  await writeFile(ARCHIVO, JSON.stringify({ parametros, categorias, productos }, null, 1) + '\n');
  // "nuevo" es la página que abre los productos creados después de compilar
  const paginas = ['nuevo', ...productos.map((p) => p.id)];
  await writeFile(RUTAS, paginas.map((p) => `/producto/${p}`).join('\n') + '\n');
  console.log(`Datos actualizados: ${productos.length} productos en ${categorias.length} categorías.`);
} catch (error) {
  const guardado = JSON.parse(await readFile(ARCHIVO, 'utf8'));
  console.warn(`AVISO: no se pudieron actualizar los datos (${error.message}).`);
  console.warn(`Se usan los últimos guardados: ${guardado.productos.length} productos.`);
}
