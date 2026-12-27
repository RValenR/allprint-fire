// Convierte la copia de la base que exporta phpMyAdmin (MySQL) al formato de Cloudflare D1.
// Uso: node scripts/convertir-base.mjs ../u944555991_allprint_db.sql
// Solo pasa las tablas que usa la web. El resto, como "usuarios", se queda fuera.
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const TABLAS = ['categorias', 'productos', 'parametros', 'imagenes', 'ofertas'];
const SALIDA = new URL('../base/allprint.sql', import.meta.url);

const ESCAPES = { n: '\n', r: '\r', t: '\t', 0: '\0', b: '\b', Z: '\x1a' };

/** Separa el SQL en piezas: { texto } para lo entrecomillado y { signo } para lo demás. */
function* leer(sql) {
  let i = 0;
  while (i < sql.length) {
    const c = sql[i];
    if (/\s/.test(c)) {
      i++;
    } else if (c === '#' || /^--(\s|$)/.test(sql.slice(i, i + 3))) {
      const fin = sql.indexOf('\n', i);
      i = fin < 0 ? sql.length : fin + 1;
    } else if (sql.startsWith('/*', i)) {
      const fin = sql.indexOf('*/', i);
      i = fin < 0 ? sql.length : fin + 2;
    } else if (c === "'" || c === '"') {
      let texto = '';
      for (i++; ; i++) {
        if (i >= sql.length) throw new Error('El archivo está cortado: falta cerrar una comilla.');
        if (sql[i] === '\\') {
          i++;
          texto += ESCAPES[sql[i]] ?? sql[i];
        } else if (sql[i] === c) {
          if (sql[i + 1] !== c) break;
          texto += c;
          i++;
        } else {
          texto += sql[i];
        }
      }
      i++;
      yield { texto };
    } else if (c === '`') {
      const fin = sql.indexOf('`', i + 1);
      yield { nombre: sql.slice(i + 1, fin) };
      i = fin + 1;
    } else {
      const palabra = sql.slice(i).match(/^-?[\w.$]+/)?.[0] ?? c;
      yield { signo: palabra };
      i += palabra.length;
    }
  }
}

function* sentencias(sql) {
  let actual = [];
  for (const pieza of leer(sql)) {
    if (pieza.signo === ';') {
      if (actual.length) yield actual;
      actual = [];
    } else {
      actual.push(pieza);
    }
  }
  if (actual.length) yield actual;
}

const es = (pieza, palabra) => pieza?.signo?.toUpperCase() === palabra;
const empieza = (piezas, ...palabras) => palabras.every((p, i) => es(piezas[i], p));
const comillas = (nombre) => `"${nombre.replaceAll('"', '""')}"`;

/** Parte por las comas que no están dentro de paréntesis. */
function partir(piezas) {
  const partes = [[]];
  let nivel = 0;
  for (const p of piezas) {
    if (p.signo === '(') nivel++;
    if (p.signo === ')') nivel--;
    if (p.signo === ',' && nivel === 0) partes.push([]);
    else partes.at(-1).push(p);
  }
  return partes;
}

/** Lo que hay entre el paréntesis que abre en "desde" y el que lo cierra. */
function dentro(piezas, desde) {
  let nivel = 0;
  for (let i = desde; i < piezas.length; i++) {
    if (piezas[i].signo === '(') nivel++;
    if (piezas[i].signo === ')' && --nivel === 0) {
      return { contenido: piezas.slice(desde + 1, i), fin: i };
    }
  }
  throw new Error('El archivo está cortado: falta cerrar un paréntesis.');
}

function valor(piezas) {
  if (piezas.length === 1) {
    const [{ texto, signo }] = piezas;
    if (texto !== undefined) {
      // Los saltos de línea van como char(): así Git no los cambia en Windows
      return `'${texto.replaceAll("'", "''")}'`
        .replaceAll('\r', "'||char(13)||'")
        .replaceAll('\n', "'||char(10)||'");
    }
    if (/^-?\d+(\.\d+)?$/.test(signo ?? '')) return signo;
    if (/^null$/i.test(signo ?? '')) return 'NULL';
  }
  throw new Error(`Valor que no sé convertir: ${piezas.map((p) => p.signo ?? p.texto).join(' ')}`);
}

function tipo(palabra) {
  if (/int|^bit|^bool/i.test(palabra)) return 'INTEGER';
  if (/^(decimal|numeric|float|double|real)/i.test(palabra)) return 'REAL';
  return 'TEXT';
}

function columna(piezas) {
  const c = { nombre: piezas[0].nombre, tipo: tipo(piezas[1].signo), extra: '' };
  piezas.forEach((p, i) => {
    if (es(p, 'NOT') && es(piezas[i + 1], 'NULL')) c.extra += ' NOT NULL';
    if (es(p, 'DEFAULT')) {
      const inicial = piezas[i + 1];
      c.extra += /^current_timestamp$/i.test(inicial.signo ?? '')
        ? ' DEFAULT CURRENT_TIMESTAMP'
        : ` DEFAULT ${valor([inicial])}`;
    }
  });
  return c;
}

const nombres = (piezas) => piezas.filter((p) => p.nombre).map((p) => p.nombre);

export function convertir(sql) {
  const tablas = new Map();
  const omitidas = [];

  for (const s of sentencias(sql)) {
    if (empieza(s, 'CREATE', 'TABLE')) {
      const abre = s.findIndex((p) => p.signo === '(');
      const nombre = s[abre - 1].nombre;
      if (!TABLAS.includes(nombre)) {
        omitidas.push(nombre);
        continue;
      }
      const tabla = { columnas: [], clave: [], filas: [] };
      for (const parte of partir(dentro(s, abre).contenido)) {
        if (parte[0].nombre) tabla.columnas.push(columna(parte));
        else if (empieza(parte, 'PRIMARY', 'KEY')) tabla.clave = nombres(parte);
      }
      tablas.set(nombre, tabla);
    } else if (empieza(s, 'ALTER', 'TABLE') && tablas.has(s[2].nombre)) {
      for (const parte of partir(s.slice(3))) {
        if (empieza(parte, 'ADD', 'PRIMARY', 'KEY')) tablas.get(s[2].nombre).clave = nombres(parte);
      }
    } else if (empieza(s, 'INSERT', 'INTO') && tablas.has(s[2].nombre)) {
      const tabla = tablas.get(s[2].nombre);
      const inicio = s.findIndex((p) => es(p, 'VALUES'));
      const columnas =
        inicio > 3 ? nombres(s.slice(3, inicio)) : tabla.columnas.map((c) => c.nombre);
      for (let i = inicio + 1; i < s.length; i++) {
        if (s[i].signo !== '(') continue;
        const { contenido, fin } = dentro(s, i);
        const valores = partir(contenido).map(valor);
        if (valores.length !== columnas.length) throw new Error(`Fila incompleta en ${s[2].nombre}.`);
        tabla.filas.push({ columnas, valores });
        i = fin;
      }
    }
  }

  const faltan = TABLAS.filter((t) => !tablas.has(t));
  if (faltan.length) throw new Error(`En el archivo faltan estas tablas: ${faltan.join(', ')}.`);

  const lineas = [
    '-- Base de AllPrint para Cloudflare D1. La crea scripts/convertir-base.mjs.',
    '-- Al cargarla se reemplaza todo lo que haya en la base de Cloudflare.',
  ];
  for (const nombre of TABLAS) {
    const { columnas, clave, filas } = tablas.get(nombre);
    const definiciones = columnas.map((c) => {
      // Con INTEGER PRIMARY KEY, SQLite numera solo las filas nuevas
      const esClave = clave.length === 1 && clave[0] === c.nombre;
      return `  ${comillas(c.nombre)} ${c.tipo}${esClave ? ' PRIMARY KEY' : ''}${c.extra}`;
    });
    if (clave.length > 1) definiciones.push(`  PRIMARY KEY (${clave.map(comillas).join(', ')})`);
    lineas.push('', `DROP TABLE IF EXISTS ${comillas(nombre)};`);
    lineas.push(`CREATE TABLE ${comillas(nombre)} (`, definiciones.join(',\n'), ');');
    for (const f of filas) {
      lineas.push(
        `INSERT INTO ${comillas(nombre)} (${f.columnas.map(comillas).join(', ')}) VALUES (${f.valores.join(', ')});`,
      );
    }
  }
  const cuenta = Object.fromEntries(TABLAS.map((t) => [t, tablas.get(t).filas.length]));
  return { sql: lineas.join('\n') + '\n', cuenta, omitidas };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const archivo = process.argv[2];
  if (!archivo) {
    console.error('Falta el archivo: node scripts/convertir-base.mjs ../u944555991_allprint_db.sql');
    process.exit(1);
  }
  const { sql, cuenta, omitidas } = convertir(await readFile(archivo, 'utf8'));
  await writeFile(SALIDA, sql);
  console.log('Creado base/allprint.sql con:');
  for (const [tabla, filas] of Object.entries(cuenta)) console.log(`  ${tabla}: ${filas}`);
  if (omitidas.length) console.log(`Tablas que no se pasan: ${omitidas.join(', ')}`);
}
