#!/usr/bin/env node
/**
 * Reinicia el almacén de demostración (.data/db.json).
 * El archivo se regenera automáticamente con los datos semilla en la
 * siguiente petición a la aplicación.
 */
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const dataDir = path.join(root, ".data");
const dbFile = path.join(dataDir, "db.json");

if (fs.existsSync(dbFile)) {
  fs.unlinkSync(dbFile);
  console.log("✔ Base de demostración eliminada:", path.relative(root, dbFile));
} else {
  console.log("• No existe una base de demostración; se creará en el próximo arranque.");
}

console.log("  Los datos semilla se regeneran automáticamente.");
console.log("  Admin:      admin@uptaragua.edu.ve / UptAragua2026*");
console.log("  Profesor:   profesor@uptaragua.edu.ve / UptAragua2026*");
console.log("  Estudiante: estudiante@uptaragua.edu.ve / UptAragua2026*");
