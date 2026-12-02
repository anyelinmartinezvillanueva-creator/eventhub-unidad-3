import type { DataSource } from 'typeorm';
import { ApiError } from '../lib/errors';
export const reportQueries = {
  'eventos-detalle': `SELECT e.ID_EVENTO AS "id", e.NOMBRE AS "evento", c.NOMBRE AS "categoria", s.NOMBRE AS "sede", u.NOMBRE AS "organizador" FROM EVENTO e INNER JOIN CATEGORIA c ON c.ID_CATEGORIA=e.ID_CATEGORIA INNER JOIN SEDE s ON s.ID_SEDE=e.ID_SEDE INNER JOIN USUARIO u ON u.ID_USUARIO=e.ID_ORGANIZADOR ORDER BY e.ID_EVENTO`,
  'ofertas-detalle': `SELECT o.ID_OFERTA AS "id", e.NOMBRE AS "evento", t.NOMBRE AS "tipo", o.PRECIO AS "precio", o.CUPO AS "cupo" FROM OFERTA_BOLETO o INNER JOIN EVENTO e ON e.ID_EVENTO=o.ID_EVENTO INNER JOIN TIPO_BOLETO t ON t.ID_TIPO_BOLETO=o.ID_TIPO_BOLETO ORDER BY o.ID_OFERTA`,
  'eventos-categorias': `SELECT c.ID_CATEGORIA AS "id", c.NOMBRE AS "categoria", COUNT(e.ID_EVENTO) AS "total" FROM CATEGORIA c INNER JOIN EVENTO e ON e.ID_CATEGORIA=c.ID_CATEGORIA GROUP BY c.ID_CATEGORIA,c.NOMBRE ORDER BY c.ID_CATEGORIA`,
  'aforo-sedes': `SELECT s.ID_SEDE AS "id", s.NOMBRE AS "sede", s.CAPACIDAD AS "capacidad", COUNT(e.ID_EVENTO) AS "eventos", SUM(e.AFORO) AS "aforoProgramado" FROM SEDE s INNER JOIN EVENTO e ON e.ID_SEDE=s.ID_SEDE GROUP BY s.ID_SEDE,s.NOMBRE,s.CAPACIDAD ORDER BY s.ID_SEDE`,
  'ofertas-categorias': `SELECT c.ID_CATEGORIA AS "id", c.NOMBRE AS "categoria", COUNT(o.ID_OFERTA) AS "ofertas", AVG(o.PRECIO) AS "precioPromedio" FROM CATEGORIA c INNER JOIN EVENTO e ON e.ID_CATEGORIA=c.ID_CATEGORIA INNER JOIN OFERTA_BOLETO o ON o.ID_EVENTO=e.ID_EVENTO GROUP BY c.ID_CATEGORIA,c.NOMBRE ORDER BY c.ID_CATEGORIA`,
} as const;
export type Report = keyof typeof reportQueries;
const fields: Record<Report,string[]> = {
 'eventos-detalle':['id','evento','categoria','sede','organizador'],
 'ofertas-detalle':['id','evento','tipo','precio','cupo'],
 'eventos-categorias':['id','categoria','total'],
 'aforo-sedes':['id','sede','capacidad','eventos','aforoProgramado'],
 'ofertas-categorias':['id','categoria','ofertas','precioPromedio'],
};
export function reportDto(report:Report,row:Record<string,unknown>) {
 return Object.fromEntries(fields[report].map(key=>[key,row[key]]));
}
export class ReportsService {
 constructor(private db: Pick<DataSource,'query'>) {}
 async run(report:Report) {
   try {
     const rows: Record<string,unknown>[] = await this.db.query(reportQueries[report]);
     return rows.map(row=>reportDto(report,row));
   } catch { throw new ApiError(503,'No fue posible consultar el reporte en Oracle'); }
 }
}
