// npm run test:base
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { convertir } from './convertir-base.mjs';

const COPIA = `-- phpMyAdmin SQL Dump
/*!40101 SET NAMES utf8mb4 */;
CREATE TABLE \`categorias\` (
  \`id\` int(11) NOT NULL,
  \`nombre\` varchar(100) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
INSERT INTO \`categorias\` (\`id\`, \`nombre\`) VALUES
(1, 'CD´s; "DVD\\'s"'),
(2, 'Señaléticas');
CREATE TABLE \`productos\` (
  \`id\` int(11) NOT NULL,
  \`nombre\` varchar(100) DEFAULT NULL,
  \`descripcion\` text DEFAULT NULL,
  \`creado\` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
);
INSERT INTO \`productos\` (\`id\`, \`nombre\`, \`descripcion\`) VALUES
(60, 'Taza', 'Uno (1), dos\\r\\n<li>it''s \\\\ 5%</li>'), (7, NULL, '');
CREATE TABLE \`parametros\` (\`nombre\` varchar(50) NOT NULL, \`valor\` text);
CREATE TABLE \`imagenes\` (\`id\` int NOT NULL, \`tipo\` enum('banner','producto') NOT NULL DEFAULT 'banner');
CREATE TABLE \`ofertas\` (\`id\` int NOT NULL, \`descuento\` decimal(5,2) DEFAULT 0.00, \`destacada\` tinyint(1) DEFAULT 0);
INSERT INTO \`ofertas\` VALUES (1, 12.50, 1);
CREATE TABLE \`usuarios\` (\`id\` int NOT NULL, \`clave\` varchar(200));
INSERT INTO \`usuarios\` (\`id\`, \`clave\`) VALUES (1, 'secreto');
ALTER TABLE \`categorias\` ADD PRIMARY KEY (\`id\`);
ALTER TABLE \`productos\` ADD PRIMARY KEY (\`id\`), ADD KEY \`nombre\` (\`nombre\`);
ALTER TABLE \`productos\` MODIFY \`id\` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;
`;

test('la copia de MySQL se abre en SQLite con los mismos datos', () => {
  const { sql, cuenta } = convertir(COPIA);
  const base = new DatabaseSync(':memory:');
  base.exec(sql);
  const una = (consulta) => ({ ...base.prepare(consulta).get() });

  assert.equal(una('SELECT nombre FROM categorias WHERE id = 1').nombre, `CD´s; "DVD's"`);
  assert.deepEqual(una('SELECT nombre, descripcion FROM productos WHERE id = 60'), {
    nombre: 'Taza',
    descripcion: "Uno (1), dos\r\n<li>it's \\ 5%</li>",
  });
  assert.equal(una('SELECT nombre FROM productos WHERE id = 7').nombre, null);
  assert.deepEqual(una('SELECT * FROM ofertas'), { id: 1, descuento: 12.5, destacada: 1 });
  assert.deepEqual(cuenta, { categorias: 2, productos: 2, parametros: 0, imagenes: 0, ofertas: 1 });

  base.exec("INSERT INTO productos (nombre) VALUES ('Nuevo')");
  assert.equal(una("SELECT id FROM productos WHERE nombre = 'Nuevo'").id, 61);
});

test('la tabla de usuarios no se pasa', () => {
  const { sql, omitidas } = convertir(COPIA);
  assert.deepEqual(omitidas, ['usuarios']);
  assert.ok(!sql.includes('secreto'));
});

test('un archivo cortado o de otra base da error', () => {
  assert.throws(() => convertir(COPIA.slice(0, 320)));
  assert.throws(() => convertir('CREATE TABLE `otra` (`id` int);'), /faltan/);
});
