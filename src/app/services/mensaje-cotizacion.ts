/** Un producto de la lista tal como va en el mensaje. */
export interface LineaMensaje {
  nombre: string;
  cantidad: number | null; // null: el cliente todavía no la sabe
  nota: string;
  precio?: number | null; // sin precio, se cotiza
}

export interface DatosCliente {
  extra: string;
  fecha: string;
  nombre: string;
}

// WhatsApp no publica un límite, pero los enlaces muy largos pueden fallar en algunos equipos
export const LARGO_MAXIMO = 1900;

const dolares = (n: number) =>
  '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const enUnaLinea = (texto: string) => texto.replace(/\s+/g, ' ').trim();

/**
 * Mismo formato que Clicatálogo. Usa "-" y "x" porque "•" y "×" ocupan mucho más en el enlace.
 * Los grupos y el total solo aparecen cuando hay productos con precio.
 */
export function armarMensaje(lineas: LineaMensaje[], cliente: DatosCliente): string {
  const conPrecio = lineas.filter((l) => l.precio);
  const sinPrecio = lineas.filter((l) => !l.precio);
  const bloques: string[][] = [];

  if (conPrecio.length) {
    bloques.push(['*Con precio*', ...conPrecio.map(renglon)]);
    if (sinPrecio.length) bloques.push(['*Precio a consultar*', ...sinPrecio.map(renglon)]);
    bloques.push(totales(conPrecio, sinPrecio.length));
  } else {
    bloques.push(sinPrecio.map(renglon));
  }

  const extra = cliente.extra.trim();
  bloques.push([
    ...(extra ? [`${lineas.length ? 'También' : 'Necesito'}: ${extra}`] : []),
    ...(cliente.fecha.trim() ? [`Para: ${enUnaLinea(cliente.fecha)}`] : []),
    ...(cliente.nombre.trim() ? [`Nombre: ${enUnaLinea(cliente.nombre)}`] : []),
  ]);

  const cuerpo = bloques.filter((b) => b.length).map((b) => b.join('\n'));
  return [`Hola AllPrint, quiero cotizar${cuerpo.length ? ':' : '.'}`, ...cuerpo].join('\n\n');
}

function renglon(l: LineaMensaje): string {
  let texto = l.cantidad ? `- ${l.cantidad} x ${l.nombre}` : `- ${l.nombre} (cantidad por definir)`;
  if (l.precio) texto += l.cantidad ? `: ${dolares(l.cantidad * l.precio)}` : `: ${dolares(l.precio)} c/u`;
  if (enUnaLinea(l.nota)) texto += `\n  Detalle: ${enUnaLinea(l.nota)}`;
  return texto;
}

function totales(conPrecio: LineaMensaje[], sinPrecio: number): string[] {
  const conCantidad = conPrecio.filter((l) => l.cantidad);
  if (!conCantidad.length) return [];
  const total = conCantidad.reduce((suma, l) => suma + l.cantidad! * l.precio!, 0);
  const completo = !sinPrecio && conCantidad.length === conPrecio.length;
  return [
    `*${completo ? 'Total' : 'Total parcial'}: ${dolares(total)}*`,
    ...(sinPrecio ? [`Falta el precio de ${sinPrecio} ${sinPrecio === 1 ? 'producto' : 'productos'}.`] : []),
  ];
}
