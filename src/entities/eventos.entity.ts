import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity({ name: 'EVENTO' })
export class Evento {
  @PrimaryGeneratedColumn('identity', { name: 'ID_EVENTO', type: 'number' })
  id_evento!: number;
  @Column({"name": "ID_ORGANIZADOR", "type": "number", "nullable": false})
  id_organizador!: number;
  @Column({"name": "ID_SEDE", "type": "number", "nullable": false})
  id_sede!: number;
  @Column({"name": "ID_CATEGORIA", "type": "number", "nullable": false})
  id_categoria!: number;
  @Column({"name": "NOMBRE", "type": "varchar2", "nullable": false, "length": 120})
  nombre!: string;
  @Column({"name": "FECHA_INICIO", "type": "date", "nullable": false})
  fecha_inicio!: Date;
  @Column({"name": "FECHA_FIN", "type": "date", "nullable": false})
  fecha_fin!: Date;
  @Column({"name": "AFORO", "type": "number", "nullable": false})
  aforo!: number;
  @Column({"name": "COMISION_PCT", "type": "number", "nullable": true, "precision": 5, "scale": 2})
  comision_pct!: number | null;
  @Column({"name": "ESTADO", "type": "varchar2", "nullable": true, "length": 12})
  estado!: string | null;
}
