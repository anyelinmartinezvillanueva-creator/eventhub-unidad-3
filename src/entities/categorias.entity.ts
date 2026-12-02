import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity({ name: 'CATEGORIA' })
export class Categoria {
  @PrimaryGeneratedColumn('identity', { name: 'ID_CATEGORIA', type: 'number' })
  id_categoria!: number;
  @Column({"name": "NOMBRE", "type": "varchar2", "nullable": false, "length": 40})
  nombre!: string;
}
