import { describe,it,expect,vi } from 'vitest';
import { ReportsService, reportQueries, type Report } from '../services/reports.service';
describe.each(Object.keys(reportQueries) as Report[])('Servicio INNER JOIN %s',report=>{
 it('consulta Oracle y devuelve solo campos del DTO',async()=>{
  const query=vi.fn().mockResolvedValue([{id:7,evento:'Festival',categoria:'Cultural',sede:'Foro',organizador:'Demo',tipo:'General',precio:350,cupo:800,total:1,capacidad:1200,eventos:1,aforoProgramado:1000,ofertas:1,precioPromedio:350,hash_contrasena:'NO_PUBLICAR'}]);
  const rows=await new ReportsService({query}).run(report);
  expect(query).toHaveBeenCalledWith(reportQueries[report]);
  expect(reportQueries[report]).toMatch(/INNER JOIN/);
  expect(rows[0].id).toBe(7);expect(rows[0]).not.toHaveProperty('hash_contrasena');
  if(report==='eventos-detalle') expect(rows[0]).toEqual({id:7,evento:'Festival',categoria:'Cultural',sede:'Foro',organizador:'Demo'});
  if(report==='ofertas-detalle') expect(rows[0]).toEqual({id:7,evento:'Festival',tipo:'General',precio:350,cupo:800});
  if(report==='eventos-categorias') expect(rows[0]).toEqual({id:7,categoria:'Cultural',total:1});
  if(report==='aforo-sedes') expect(rows[0]).toEqual({id:7,sede:'Foro',capacidad:1200,eventos:1,aforoProgramado:1000});
  if(report==='ofertas-categorias') expect(rows[0]).toEqual({id:7,categoria:'Cultural',ofertas:1,precioPromedio:350});
 });
 it('convierte un fallo de Oracle en un error controlado',async()=>{
  const query=vi.fn().mockRejectedValue(new Error('ORA-01017 secreto'));
  await expect(new ReportsService({query}).run(report)).rejects.toMatchObject({status:503,message:'No fue posible consultar el reporte en Oracle'});
 });
 it('responde una lista vacía cuando no hay coincidencias',async()=>{
  expect(await new ReportsService({query:vi.fn().mockResolvedValue([])}).run(report)).toEqual([]);
 });
});
