// Descarga una vez los productos, categorías y datos de contacto, y los guarda
// dentro de la web. Se ejecuta solo antes de cada "npm run build".
// Si el servidor no responde, la web se compila con los últimos datos guardados.
import { readFile, writeFile } from 'node:fs/promises';

const API = 'https://allprint-backend.vercel.app/api';
const ARCHIVO = new URL('../src/app/datos/catalogo.json', import.meta.url);
const RUTAS = new URL('../rutas.txt', import.meta.url);

async function pedir(ruta) {
  const respuesta = await fetch(`${API}/${ruta}`, { signal: AbortSignal.timeout(20000) });
  if (!respuesta.ok) throw new Error(`${ruta} respondió ${respuesta.status}`);
  return respuesta.json();
}

try {
  const [categorias, parametros] = await Promise.all([pedir('categorias'), pedir('parametros')]);
  const productos = [];
  // De una en una: el plan de Hostinger limita las conexiones a la base por hora.
  for (const categoria of categorias) {
    productos.push(...(await pedir(`productos?categoriaId=${categoria.id}`)));
  }
  if (!categorias.length || !productos.length) throw new Error('el servidor no devolvió productos');

  for (const producto of productos) producto.url = (producto.url ?? '').trim();
  await writeFile(ARCHIVO, JSON.stringify({ parametros, categorias, productos }, null, 1) + '\n');
  await writeFile(RUTAS, productos.map((p) => `/producto/${p.id}`).join('\n') + '\n');
  console.log(`Datos actualizados: ${productos.length} productos en ${categorias.length} categorías.`);
} catch (error) {
  const guardado = JSON.parse(await readFile(ARCHIVO, 'utf8'));
  console.warn(`AVISO: no se pudieron actualizar los datos (${error.message}).`);
  console.warn(`Se usan los últimos guardados: ${guardado.productos.length} productos.`);
}
