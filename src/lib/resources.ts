import { z } from 'zod';
import { Categoria } from '../entities/categorias.entity';
import { Sede } from '../entities/sedes.entity';
import { TipoBoleto } from '../entities/tipos-boleto.entity';
import { Evento } from '../entities/eventos.entity';
import { OfertaBoleto } from '../entities/ofertas.entity';
const id = z.number().int().positive();
const date = z.iso.datetime({offset:true}).transform(v=>new Date(v));
export const resources = {
  categorias: { entity: Categoria, pk: 'id_categoria', schema: z.object({nombre:z.string().trim().min(1).max(40)}).strict() },
  sedes: { entity: Sede, pk:'id_sede', schema:z.object({nombre:z.string().trim().min(1).max(100),direccion:z.string().trim().min(1).max(200),capacidad:id.max(99999999)}).strict() },
  'tipos-boleto': {entity:TipoBoleto, pk:'id_tipo_boleto',schema:z.object({nombre:z.string().trim().min(1).max(20)}).strict()},
  eventos: {entity:Evento,pk:'id_evento',schema:z.object({id_organizador:id,id_sede:id,id_categoria:id,nombre:z.string().trim().min(1).max(120),fecha_inicio:date,fecha_fin:date,aforo:id.max(99999999),comision_pct:z.number().min(0).max(100).multipleOf(0.01),estado:z.string().trim().min(1).max(12)}).strict().refine(v=>v.fecha_fin>v.fecha_inicio,{message:'fecha_fin debe ser posterior a fecha_inicio'})},
  ofertas: {entity:OfertaBoleto,pk:'id_oferta',schema:z.object({id_evento:id,id_tipo_boleto:id,precio:z.number().min(0).max(99999999.99).multipleOf(0.01),beneficios:z.string().max(300).nullable(),cupo:z.number().int().min(0).max(99999999)}).strict()},
} as const;
export type Resource = keyof typeof resources;
