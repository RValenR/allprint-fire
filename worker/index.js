// El servidor de AllPrint en Cloudflare. Entrega los datos de la base (D1) en /api
// y abre los productos que se crearon después de compilar la web.
// Los archivos de la web los entrega Cloudflare directamente, sin pasar por aquí.

const CORS = { 'Access-Control-Allow-Origin': '*' };

const json = (datos, estado = 200, cabeceras = {}) =>
  Response.json(datos, { status: estado, headers: { ...CORS, ...cabeceras } });

const enObjeto = (filas) => Object.fromEntries(filas.map((f) => [f.nombre, f.valor]));

/** Todo lo que muestra la web, en una sola llamada. */
async function catalogo(db) {
  const [categorias, productos, parametros] = await db.batch([
    db.prepare('SELECT id, nombre FROM categorias'),
    db.prepare('SELECT id, nombre, url, descripcion, categoria_id FROM productos'),
    db.prepare('SELECT nombre, valor FROM parametros'),
  ]);
  return json(
    {
      categorias: categorias.results,
      productos: productos.results,
      parametros: enObjeto(parametros.results),
    },
    200,
    // Un cambio en la base se ve como mucho un minuto después
    { 'Cache-Control': 'public, max-age=60' },
  );
}

async function productosDe(db, categoriaId) {
  if (!categoriaId) return json({ error: 'Categoría no especificada' }, 400);
  const { results } = await db
    .prepare('SELECT * FROM productos WHERE categoria_id = ?')
    .bind(categoriaId)
    .all();
  return json(results);
}

async function producto(db, id) {
  const fila = await db
    .prepare(
      `SELECT productos.id, productos.nombre, productos.url, productos.descripcion,
              categorias.nombre AS categoria
       FROM productos
       JOIN categorias ON productos.categoria_id = categorias.id
       WHERE productos.id = ?`,
    )
    .bind(id)
    .first();
  return fila ? json(fila) : json({ error: 'Producto no encontrado' }, 404);
}

async function imagenes(db, tipo) {
  if (!['banner', 'producto', 'promocion'].includes(tipo)) {
    return json({ error: 'Tipo inválido' }, 400);
  }
  const { results } = await db
    .prepare('SELECT id, url FROM imagenes WHERE tipo = ?')
    .bind(tipo)
    .all();
  return json(results);
}

/** Responde las rutas de datos, o null si la dirección no es una de ellas. */
async function responderDatos(url, db) {
  const ruta = url.pathname.replace(/\/$/, '');
  if (ruta === '/api/catalogo') return catalogo(db);
  if (ruta === '/api/categorias') {
    return json((await db.prepare('SELECT * FROM categorias').all()).results);
  }
  if (ruta === '/api/productos') return productosDe(db, url.searchParams.get('categoriaId'));
  if (ruta === '/api/parametros') {
    return json(enObjeto((await db.prepare('SELECT nombre, valor FROM parametros').all()).results));
  }
  if (ruta === '/api/ofertas/destacada') {
    return json(await db.prepare('SELECT * FROM ofertas WHERE destacada = 1 LIMIT 1').first());
  }
  const unProducto = ruta.match(/^\/api\/productos\/(\d+)$/);
  if (unProducto) return producto(db, Number(unProducto[1]));
  const porTipo = ruta.match(/^\/imagenes\/([^/]+)$/);
  if (porTipo) return imagenes(db, porTipo[1]);
  return ruta.startsWith('/api/') ? json({ error: 'No existe' }, 404) : null;
}

const BOTONES = ['producto', 'lista', 'copiar-lista', 'consulta'];
const PAGINAS = ['inicio', 'productos', 'categoria', 'producto', 'cotizacion', 'quienes-somos', 'contactanos', 'ubicanos'];
const HOY = "date('now', '-5 hours')"; // la fecha en Ecuador

/**
 * Suma un clic en WhatsApp al total del día. Solo acepta valores conocidos y pedidos
 * de la propia web: así nadie puede llenar la base, aunque sí inflar un total.
 */
async function contarClic(request, url, db) {
  if (request.headers.get('Origin') !== url.origin) return json({ error: 'No permitido' }, 403);
  // La dirección de prueba usa la misma base: sus clics no cuentan
  if (url.hostname.endsWith('.workers.dev')) return new Response(null, { status: 204 });

  const texto = await request.text();
  let clic;
  try {
    clic = texto.length <= 2000 ? JSON.parse(texto) : null;
  } catch {
    clic = null;
  }
  if (!BOTONES.includes(clic?.boton)) return json({ error: 'Clic inválido' }, 400);

  const pagina = PAGINAS.includes(clic.pagina) ? clic.pagina : 'otra';
  const ids = Array.isArray(clic.productos) ? clic.productos : [];
  const productos = [...new Set(ids.filter((id) => Number.isInteger(id)))].slice(0, 60);
  await db.batch([
    db
      .prepare(
        `INSERT INTO clics (dia, boton, pagina, total) VALUES (${HOY}, ?, ?, 1)
         ON CONFLICT (dia, boton, pagina) DO UPDATE SET total = total + 1`,
      )
      .bind(clic.boton, pagina),
    db
      .prepare(
        `INSERT INTO clics_productos (dia, producto_id, total)
         SELECT ${HOY}, id, 1 FROM productos WHERE id IN (SELECT value FROM json_each(?))
         ON CONFLICT (dia, producto_id) DO UPDATE SET total = total + 1`,
      )
      .bind(JSON.stringify(productos)),
  ]);
  return new Response(null, { status: 204 });
}

const NO_EXISTE = `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página no encontrada | AllPrint</title>
<body style="font-family: sans-serif; max-width: 32rem; margin: 15vh auto; padding: 0 1rem">
<h1>Esta página no existe</h1>
<p><a href="/productos/">Ver los productos de AllPrint</a></p>
`;

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/api/clic') {
      try {
        return await contarClic(request, url, env.DB);
      } catch (error) {
        console.error('Error al contar el clic:', error);
        return json({ error: 'Error al guardar' }, 500);
      }
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return json({ error: 'Método no permitido' }, 405, { Allow: 'GET, HEAD' });
    }

    try {
      const datos = await responderDatos(url, env.DB);
      if (datos) return datos;
    } catch (error) {
      console.error('Error al leer la base:', error);
      return json({ error: 'Error al leer la base' }, 500);
    }

    // Un producto creado después de compilar no tiene su propia página:
    // se entrega "nuevo", que lo busca en la base.
    if (/^\/producto\/\d+\/?$/.test(url.pathname)) {
      return env.ASSETS.fetch(new URL('/producto/nuevo/', url));
    }

    // Lo mismo con una categoría nueva, o con el enlace de una que cambió de nombre
    if (/^\/categoria\/[a-z0-9-]*\d\/?$/.test(url.pathname)) {
      return env.ASSETS.fetch(new URL('/categoria/nueva/', url));
    }

    return new Response(NO_EXISTE, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
};
