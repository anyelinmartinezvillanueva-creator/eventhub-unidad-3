import 'reflect-metadata';
import { describe,it,expect } from 'vitest';
import { DataSource } from 'typeorm';
import { Categoria } from '../entities/categorias.entity';
import { Sede } from '../entities/sedes.entity';
import { TipoBoleto } from '../entities/tipos-boleto.entity';
import { Usuario } from '../entities/usuarios.entity';
import { Evento } from '../entities/eventos.entity';
import { OfertaBoleto } from '../entities/ofertas.entity';

describe('Mapeo Oracle sin conexión de red',()=>{
 it('valida metadatos y genera INSERT con identity y nombres físicos',async()=>{
  const ds=new DataSource({type:'oracle',username:'NO_CONECTAR',password:'NO_CONECTAR',connectString:'NO_CONECTAR',entities:[Categoria,Sede,TipoBoleto,Usuario,Evento,OfertaBoleto],synchronize:false});
  await (ds as unknown as {buildMetadatas():Promise<void>}).buildMetadatas();
  expect(ds.entityMetadatas).toHaveLength(6);
  for(const metadata of ds.entityMetadatas){
   expect(metadata.primaryColumns[0].generationStrategy).toBe('identity');
   expect(metadata.columns.every(c=>c.databaseName===c.databaseName.toUpperCase())).toBe(true);
  }
  expect(ds.getMetadata(Usuario).findColumnWithPropertyName('hash_contrasena')?.isSelect).toBe(false);
  const [sql,parameters]=ds.createQueryBuilder().insert().into(Categoria).values({nombre:'Cultural'}).getQueryAndParameters();
  expect(sql).toContain('INSERT INTO "CATEGORIA"');
  expect(sql).toContain('"ID_CATEGORIA"');
  expect(sql).toContain('DEFAULT');
  expect(parameters).toContain('Cultural');
  expect(ds.isInitialized).toBe(false);
 });
});
