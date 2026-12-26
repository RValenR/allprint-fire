import { armarMensaje } from './mensaje-cotizacion';

describe('armarMensaje', () => {
  const nadie = { extra: '', fecha: '', nombre: '' };
  const linea = (nombre: string, cantidad: number | null, precio?: number, nota = '') => ({
    nombre,
    cantidad,
    precio,
    nota,
  });

  it('sin precios, arma una lista simple sin total', () => {
    const cliente = { extra: 'un sello', fecha: 'viernes', nombre: 'Ana' };
    const lineas = [linea('Facturas', 12, undefined, 'tamaño A5\ncon copia'), linea('Lonas', null)];
    expect(armarMensaje(lineas, cliente)).toBe(
      [
        'Hola AllPrint, quiero cotizar:',
        '',
        '- 12 x Facturas',
        '  Detalle: tamaño A5 con copia',
        '- Lonas (cantidad por definir)',
        '',
        'También: un sello',
        'Para: viernes',
        'Nombre: Ana',
      ].join('\n'),
    );
  });

  it('mezcla productos con y sin precio y suma un total parcial', () => {
    expect(armarMensaje([linea('Taladro', 2, 45), linea('Cable', 10)], nadie)).toBe(
      [
        'Hola AllPrint, quiero cotizar:',
        '',
        '*Con precio*',
        '- 2 x Taladro: $90.00',
        '',
        '*Precio a consultar*',
        '- 10 x Cable',
        '',
        '*Total parcial: $90.00*',
        'Falta el precio de 1 producto.',
      ].join('\n'),
    );
  });

  it('dice Total solo si todo tiene precio y cantidad', () => {
    expect(armarMensaje([linea('A', 3, 0.1), linea('B', 1, 2)], nadie)).toContain('*Total: $2.30*');
    expect(armarMensaje([linea('A', 3, 1), linea('B', null, 2)], nadie)).toContain('*Total parcial: $3.00*');
  });

  it('con la lista vacía deja un saludo', () => {
    expect(armarMensaje([], nadie)).toBe('Hola AllPrint, quiero cotizar.');
  });
});
