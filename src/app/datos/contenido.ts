// Contenido que se edita a mano. Los productos y categorías vienen de la base
// (ver scripts/actualizar-datos.mjs).

export interface Destacado {
  id: number; // id del producto en la base
  texto: string;
  precio?: string; // por ejemplo 'Desde $25 la docena'. Si falta, no se muestra
}

// Los 3 productos de la portada
export const DESTACADOS: Destacado[] = [
  { id: 1, texto: 'Autorizadas por el SRI, también para régimen RIMPE. Desde una docena.' },
  { id: 10, texto: 'Grabados en láser, automáticos o de bolsillo.' },
  { id: 50, texto: 'En varios papeles, con laminado, barniz o relieve.' },
];

export interface Grupo {
  clave: string;
  nombre: string;
  corto: string;
  color: 'negro' | 'magenta' | 'amarillo' | 'cian';
  foto?: string; // la que lo representa en el inicio
  categorias: number[]; // ids de la base, en el orden en que se muestran
}

// Una categoría nueva que no esté aquí aparece en un grupo aparte, "Otros servicios"
export const GRUPOS: Grupo[] = [
  { clave: 'oficina', nombre: 'Documentos y oficina', corto: 'Oficina', color: 'negro', foto: 'assets/productos/21.webp', categorias: [1, 9, 20, 16, 21, 26] },
  { clave: 'publicidad', nombre: 'Publicidad y local', corto: 'Publicidad', color: 'magenta', foto: 'assets/inicio/tent.webp', categorias: [5, 2, 17, 10, 8, 25, 23] },
  { clave: 'regalos', nombre: 'Regalos con tu marca', corto: 'Regalos', color: 'amarillo', foto: 'assets/inicio/calendario.webp', categorias: [19, 12, 13, 18, 7, 24, 6] },
  { clave: 'identificacion', nombre: 'Identificación y textil', corto: 'Identificación', color: 'cian', foto: 'assets/productos/12.webp', categorias: [11, 4, 3, 15, 14, 22, 27] },
];

export const CLIENTES: { archivo: string; nombre: string }[] = [
  { archivo: 'biess', nombre: 'Biess' },
  { archivo: 'fybeca', nombre: 'Fybeca' },
  { archivo: 'kfc', nombre: 'Grupo KFC' },
  { archivo: 'kia', nombre: 'Kia' },
  { archivo: 'toyota', nombre: 'Toyota' },
  { archivo: 'sukasa', nombre: 'Sukasa' },
  { archivo: 'procredit', nombre: 'ProCredit Bank' },
  { archivo: 'santillana', nombre: 'Santillana' },
  { archivo: 'bancosolidario', nombre: 'Banco Solidario' },
  { archivo: 'edimca', nombre: 'Edimca' },
  { archivo: 'grunental', nombre: 'Grünenthal' },
  { archivo: 'humana', nombre: 'Humana' },
  { archivo: 'sri', nombre: 'SRI' },
  { archivo: 'gm', nombre: 'General Motors' },
  { archivo: 'giz', nombre: 'GIZ' },
  { archivo: 'meditropoli', nombre: 'Meditrópoli' },
  { archivo: 'citimed', nombre: 'Citimed' },
  { archivo: 'xerox', nombre: 'Xerox' },
];

// Fotos recortadas de los afiches (src/assets/productos/ID.webp). El número es la
// versión del afiche en Cloudinary: si se cambia el afiche en la base, la web deja
// de usar el recorte antiguo y muestra la imagen nueva.
export const FOTOS: Record<number, string> = { 1: '1747690962', 2: '1747691377', 3: '1747691563', 4: '1747691563', 5: '1747691779', 6: '1747691896', 7: '1747692041', 8: '1747692177', 9: '1747692305', 10: '1747692400', 11: '1747692543', 12: '1747692715', 13: '1747692852', 14: '1747692982', 15: '1747693142', 16: '1747693305', 17: '1747693399', 18: '1747693566', 19: '1747693794', 20: '1747693936', 21: '1747694094', 22: '1747694413', 23: '1747694496', 24: '1747694589', 25: '1747694662', 26: '1747694729', 27: '1747694822', 28: '1747694901', 29: '1748031757', 30: '1748031666', 31: '1748031351', 32: '1748031499', 33: '1748031617', 34: '1748031130', 35: '1748031042', 36: '1748030962', 37: '1748030864', 38: '1747692544', 39: '1747692542', 40: '1747692714', 41: '1748030370', 42: '1748029912', 43: '1748029774', 44: '1748029710', 45: '1748028997', 46: '1748028939', 47: '1747693565', 48: '1747693793', 49: '1747693934', 50: '1747694092', 51: '1747694090', 52: '1747694088', 53: '1747694086', 54: '1747694085', 55: '1747694082', 56: '1747694080', 57: '1747694079', 58: '1747694077', 59: '1748029850', 60: '1748028853' };

// Fotos altas que se muestran enteras en vez de recortarse para llenar la tarjeta
export const FOTOS_ENTERAS = [6, 35, 46, 49, 10];
