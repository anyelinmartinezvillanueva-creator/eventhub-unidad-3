import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity({ name: 'OFERTA_BOLETO' })
export class OfertaBoleto {
  @PrimaryGeneratedColumn('identity', { name: 'ID_OFERTA', type: 'number' })
  id_oferta!: number;
  @Column({"name": "ID_EVENTO", "type": "number", "nullable": false})
  id_evento!: number;
  @Column({"name": "ID_TIPO_BOLETO", "type": "number", "nullable": false})
  id_tipo_boleto!: number;
  @Column({"name": "PRECIO", "type": "number", "nullable": false, "precision": 10, "scale": 2})
  precio!: number;
  @Column({"name": "BENEFICIOS", "type": "varchar2", "nullable": true, "length": 300})
  beneficios!: string | null;
  @Column({"name": "CUPO", "type": "number", "nullable": false})
  cupo!: number;
}
