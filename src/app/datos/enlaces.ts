// Las direcciones de la web. También lo usa scripts/actualizar-datos.mjs, que corre
// directamente en Node: aquí no se puede importar nada de Angular.
export const WEB = 'https://allprintecuador.com';

/** "Señaléticas" con id 2 es /categoria/senaleticas-2. El número mantiene el enlace si cambia el nombre. */
export function rutaCategoria(c: { id: number; nombre: string }): string {
  const nombre = c.nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `/categoria/${nombre ? nombre + '-' : ''}${c.id}`;
}

/** Cloudflare sirve cada página en su carpeta: la dirección final termina en "/". */
export const rutaFinal = (ruta: string) => (ruta.endsWith('/') ? ruta : `${ruta}/`);
