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
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return json({ error: 'Método no permitido' }, 405, { Allow: 'GET, HEAD' });
    }

    const url = new URL(request.url);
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

    return new Response(NO_EXISTE, {
      status: 404,
      headers: { 'Content-Type': 'text/html; charset=utf-8' },
    });
  },
};
