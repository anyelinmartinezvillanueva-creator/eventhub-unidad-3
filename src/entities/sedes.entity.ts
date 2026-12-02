import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity({ name: 'SEDE' })
export class Sede {
  @PrimaryGeneratedColumn('identity', { name: 'ID_SEDE', type: 'number' })
  id_sede!: number;
  @Column({"name": "NOMBRE", "type": "varchar2", "nullable": false, "length": 100})
  nombre!: string;
  @Column({"name": "DIRECCION", "type": "varchar2", "nullable": false, "length": 200})
  direccion!: string;
  @Column({"name": "CAPACIDAD", "type": "number", "nullable": false})
  capacidad!: number;
}
