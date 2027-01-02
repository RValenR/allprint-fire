-- Contador de clics en WhatsApp. Se puede ejecutar las veces que haga falta: no borra nada.
-- Lo crea "npm run publicar" y "npm run base:cargar" no lo toca.
CREATE TABLE IF NOT EXISTS clics (
  dia TEXT NOT NULL,
  boton TEXT NOT NULL,
  pagina TEXT NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, boton, pagina)
);
CREATE TABLE IF NOT EXISTS clics_productos (
  dia TEXT NOT NULL,
  producto_id INTEGER NOT NULL,
  total INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (dia, producto_id)
);

-- Los últimos 30 días, por botón y por producto. Es lo que muestra "npm run clics".
CREATE VIEW IF NOT EXISTS ver_clics AS
SELECT boton, pagina, SUM(total) AS clics FROM clics
WHERE dia > date('now', '-5 hours', '-30 days')
GROUP BY boton, pagina ORDER BY clics DESC;
CREATE VIEW IF NOT EXISTS ver_clics_productos AS
SELECT COALESCE(p.nombre, 'Producto ' || c.producto_id) AS producto, SUM(c.total) AS clics
FROM clics_productos c LEFT JOIN productos p ON p.id = c.producto_id
WHERE c.dia > date('now', '-5 hours', '-30 days')
GROUP BY c.producto_id ORDER BY clics DESC;
