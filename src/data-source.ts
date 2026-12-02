import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Categoria } from './entities/categorias.entity';
import { Sede } from './entities/sedes.entity';
import { TipoBoleto } from './entities/tipos-boleto.entity';
import { Usuario } from './entities/usuarios.entity';
import { Evento } from './entities/eventos.entity';
import { OfertaBoleto } from './entities/ofertas.entity';
declare global { var eventhubConnection: Promise<DataSource> | undefined; }
export async function getDataSource(): Promise<DataSource> {
  if (!globalThis.eventhubConnection) {
    globalThis.eventhubConnection = (async () => {
      for (const key of ['DB_USER','DB_PASSWORD','DB_CONNECT_STRING','TNS_ADMIN']) {
        if (!process.env[key]) throw new Error(`Configuración incompleta: ${key}`);
      }
      for (const file of ['tnsnames.ora','ewallet.pem']) {
        if (!existsSync(join(process.env.TNS_ADMIN!, file))) throw new Error(`Falta ${file} en TNS_ADMIN`);
      }
      const ds = new DataSource({
        type: 'oracle', username: process.env.DB_USER, password: process.env.DB_PASSWORD,
        connectString: process.env.DB_CONNECT_STRING,
        entities: [Categoria,Sede,TipoBoleto,Usuario,Evento,OfertaBoleto],
        synchronize: false, logging: false,
        extra: { configDir: process.env.TNS_ADMIN, walletLocation: process.env.TNS_ADMIN,
          walletPassword: process.env.DB_WALLET_PASSWORD, poolMin: 0, poolMax: 4,
          queueTimeout: 10000 },
      });
      return ds.initialize();
    })().catch(error => { globalThis.eventhubConnection = undefined; throw error; });
  }
  return globalThis.eventhubConnection;
}
