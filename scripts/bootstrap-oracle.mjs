import oracledb from 'oracledb';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Only a fresh EVENTHUB database is accepted. No DROP or replacement operations.
process.loadEnvFile('.env.local');
for (const key of ['DB_USER','DB_PASSWORD','DB_CONNECT_STRING','TNS_ADMIN','DB_WALLET_PASSWORD']) {
  if (!process.env[key]) throw new Error(`Falta ${key} en .env.local`);
}
const tables = ['CATEGORIA','SEDE','TIPO_BOLETO','USUARIO','EVENTO','OFERTA_BOLETO','COMPRA','BOLETO','REGISTRO_BOLETO'];
const connection = await oracledb.getConnection({
  user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  connectString: process.env.DB_CONNECT_STRING,
  configDir: process.env.TNS_ADMIN, walletLocation: process.env.TNS_ADMIN,
  walletPassword: process.env.DB_WALLET_PASSWORD,
});
try {
  const identity = (await connection.execute(
    "SELECT SYS_CONTEXT('USERENV','DB_NAME') DB_NAME, SYS_CONTEXT('USERENV','SESSION_USER') SESSION_USER FROM DUAL",
    [], {outFormat:oracledb.OUT_FORMAT_OBJECT})).rows[0];
  if (!String(identity.DB_NAME).toUpperCase().endsWith('EVENTHUB')) {
    throw new Error('Protección: la conexión no corresponde a EVENTHUB. No se ejecutó DDL.');
  }
  const existing = (await connection.execute('SELECT TABLE_NAME FROM USER_TABLES', [],
    {outFormat:oracledb.OUT_FORMAT_OBJECT})).rows.map(row=>row.TABLE_NAME);
  const seedEmpty = process.argv.includes('--seed-empty');
  if (seedEmpty) {
    if (!tables.every(table=>existing.includes(table))) throw new Error('La recuperación requiere las nueve tablas existentes.');
    for (const table of tables) {
      if ((await connection.execute(`SELECT COUNT(*) FROM ${table}`)).rows[0][0] !== 0) {
        throw new Error('La recuperación exige que las nueve tablas estén vacías. No se cargaron datos.');
      }
    }
  } else if (tables.some(table=>existing.includes(table))) {
    throw new Error('Ya existe alguna tabla EventHub. Revisar el esquema; no se reemplazó nada.');
  }
  const completed=[];
  const files = seedEmpty ? ['03_datos_demo.sql','05_datos_compra.sql'] : ['01_esquema.sql','04_resto_unidad_i.sql','03_datos_demo.sql','05_datos_compra.sql'];
  for (const filename of files) {
    const sql = readFileSync(join('sql',filename),'utf8').replace(/^\s*--.*$/gm,'');
    for (const statement of sql.split(';').map(value=>value.trim()).filter(Boolean)) {
      await connection.execute(statement);
    }
    completed.push(filename);
  }
  await connection.commit();
  const counts={};
  for(const table of tables) counts[table]=(await connection.execute(`SELECT COUNT(*) FROM ${table}`)).rows[0][0];
  const organizer=(await connection.execute("SELECT ID_USUARIO FROM USUARIO WHERE CORREO='demo@example.invalid'")).rows[0][0];
  const result={fecha:new Date().toISOString(),...identity,archivos:completed,tablas:counts,id_organizador:organizer};
  mkdirSync('evidencias/oracle',{recursive:true});
  writeFileSync('evidencias/oracle/esquema.json',JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
} finally { await connection.close(); }
