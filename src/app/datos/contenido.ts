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
// Los colores van en el orden de las tintas de imprenta: cian, magenta, amarillo y negro
export const GRUPOS: Grupo[] = [
  { clave: 'oficina', nombre: 'Documentos y oficina', corto: 'Oficina', color: 'cian', foto: 'assets/productos/21.webp', categorias: [1, 9, 20, 16, 21, 26, 27, 6] },
  { clave: 'publicidad', nombre: 'Publicidad y empaques', corto: 'Publicidad', color: 'magenta', foto: 'assets/inicio/tent.webp', categorias: [5, 2, 17, 10, 8, 23] },
  { clave: 'regalos', nombre: 'Regalos con tu marca', corto: 'Regalos', color: 'amarillo', foto: 'assets/inicio/calendario.webp', categorias: [19, 12, 13, 18, 7, 3, 15, 24] },
  { clave: 'identificacion', nombre: 'Identificación y textil', corto: 'Identificación', color: 'negro', foto: 'assets/productos/12.webp', categorias: [11, 4, 14, 25, 22] },
];

// Nombres de categorías corregidos: como están en la base y como se muestran.
// Si alguien cambia el nombre en la base, vale el de la base.
const NOMBRES: Record<string, string> = {
  'Facturas y Retenciones (SRI)': 'Facturas y retenciones (SRI)',
  'Señaléticas': 'Señalética',
  'Códigos de Barras': 'Códigos de barras',
  'Roll Ups': 'Roll ups',
  'CD´s DVD´s': 'CD y DVD',
  'Sellos de Caucho': 'Sellos de caucho',
  'Identificaciones / Carnets': 'Identificaciones y carnets',
  'MousePads': 'Mouse pads',
  'Botones Pines Publicitarios': 'Botones y pines publicitarios',
  'Impresión, copiado, anillado': 'Impresión, copiado y anillado',
  'Cuadernos y Agendas': 'Cuadernos y agendas',
  'Jarros Impresos (Personalizados)': 'Jarros personalizados',
  'Papelería en General': 'Papelería en general',
  'Boletos para rifas o eventos': 'Boletos para rifas y eventos',
  'Adhesivo Textil': 'Adhesivo textil',
  'Cajas Packing': 'Cajas de empaque',
  'Artículos Sublimados': 'Artículos sublimados',
  'Vinil Normal y Textil': 'Vinil normal y textil',
  'Escaneado o Digitalización de Documentos': 'Escaneo y digitalización de documentos',
  'Personalización con Foil': 'Personalización con foil',
};
// Lo mismo con los productos: solo faltas de ortografía
const NOMBRES_PRODUCTOS: Record<string, string> = {
  'Mandiles Perzonalizados': 'Mandiles Personalizados',
  'CD´S / DVD´S': 'CD y DVD',
  'Botones Pines Publicitarios': 'Botones y Pines Publicitarios',
  'Impresión, copiado, anillado': 'Impresión, copiado y anillado',
  'Rollups de Escritorio Tamaño A4': 'Roll ups de Escritorio Tamaño A4',
};
const corregir = (nombres: Record<string, string>) => <T extends { nombre: string }>(c: T): T => ({
  ...c,
  nombre: nombres[c.nombre.trim()] ?? c.nombre,
});
export const conNombreCorregido = corregir(NOMBRES);
export const productoCorregido = corregir(NOMBRES_PRODUCTOS);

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

// La presentación de cada categoría, por su id en la base. Sale bajo el título y en Google.
// Resume lo que ya dicen sus productos: si cambias un producto, revisa también este texto.
// Las categorías con un solo producto no la necesitan.
export const TEXTOS_CATEGORIAS: Record<number, string> = {
  1: 'Facturas, notas de venta y otros documentos contables impresos en Quito por una imprenta autorizada por el SRI. Desde una docena, en papel químico o bond, también para régimen RIMPE.',
  2: 'Señalética de seguridad, direccional e informativa para oficinas, locales e instituciones en Quito. En Sintra, PVC o acrílico, con protección UV.',
  3: 'Llaveros y placas personalizadas en Quito, sublimados a full color o grabados en láser. Llaveros desde 12 unidades y placas, también para mascotas, desde una.',
  4: 'Etiquetas con códigos de barras o QR en Quito. Generamos el código en EAN13, EAN14, UPC12 o Code 128, con datos distintos en cada etiqueta si lo necesitas.',
  5: 'Roll ups en Quito de 200 x 80 cm y de escritorio en tamaño A4. Estructura de aluminio con funda de transporte y lona de 13 oz.',
  6: 'Impresión directa en CD y DVD, sobres personalizados y etiquetas adhesivas para discos en Quito.',
  7: 'Calendarios personalizados en Quito: de escritorio, colgantes, tipo póster o de bolsillo, con tu logo y tus fotos a full color. Desde una docena; los de bolsillo, desde 100.',
  10: 'Adhesivos y stickers personalizados en Quito, en papel o vinilo blanco y transparente, troquelados en la forma y el tamaño que necesites. Desde una plancha.',
  11: 'Carnets y credenciales en PVC a full color en Quito, con foto, logo, código de barras o QR. También cordones personalizados y porta credenciales.',
  12: 'Esferos personalizados en Quito con tu logo a full color, sin límite de colores. Modelos ecológicos, de clip y multifunción.',
  13: 'Mouse pads personalizados en Quito, estampados a full color con tu logo o tus fotos. Rectangulares, redondos y para gamers.',
  14: 'Estampados sin límite de colores en Quito para camisetas, gorras de malla o gabardina, manillas y cordones.',
  17: 'Material POP a medida en Quito: vibrines, habladores, tent cards, rompetráficos, volantes y afiches, desde bajas cantidades.',
  18: 'Cuadernos y agendas personalizados en Quito, de pasta dura, con tu logo e insertos impresos. Desde una docena.',
  19: 'Jarros personalizados en Quito, sublimados con tu logo o tus fotos, desde una unidad. También jarros mágicos, que muestran el diseño con bebidas calientes.',
  20: 'Papelería impresa en Quito: tarjetas de presentación, sobres, carpetas, dípticos, trípticos, folletos, libros, menús y fundas kraft con tu marca.',
  22: 'Adhesivo textil para marcar prendas en Quito, resistente al lavado y fácil de aplicar con una plancha doméstica. También mandiles con tu logo.',
  23: 'Cajas personalizadas en Quito, en cartulina plastificada a full color y a tu medida, desde una docena. También ánforas de cartón para sorteos y votaciones.',
};

// Los datos del negocio para Google. Deben ser iguales a los de su ficha de Google Maps.
export const NEGOCIO = {
  '@context': 'https://schema.org',
  '@type': 'LocalBusiness',
  '@id': 'https://allprintecuador.com/#negocio',
  name: 'AllPrint Imprenta Digital',
  description: 'Imprenta digital en Quito con entrega a domicilio y envíos a todo el Ecuador.',
  url: 'https://allprintecuador.com/',
  logo: 'https://allprintecuador.com/assets/images/allprint-logo1.webp',
  image: 'https://allprintecuador.com/assets/compartir.jpg',
  telephone: '+593985081616',
  email: 'allprint.ec@gmail.com',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Pedro García Moreno y Ángel Ludeña N59-198',
    addressLocality: 'Quito',
    addressRegion: 'Pichincha',
    postalCode: '170528',
    addressCountry: 'EC',
  },
  geo: { '@type': 'GeoCoordinates', latitude: -0.126512, longitude: -78.5032199 },
  areaServed: 'Ecuador',
};
