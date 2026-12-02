import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity({ name: 'TIPO_BOLETO' })
export class TipoBoleto {
  @PrimaryGeneratedColumn('identity', { name: 'ID_TIPO_BOLETO', type: 'number' })
  id_tipo_boleto!: number;
  @Column({"name": "NOMBRE", "type": "varchar2", "nullable": false, "length": 20})
  nombre!: string;
}
