import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';
@Entity({ name: 'USUARIO' })
export class Usuario {
  @PrimaryGeneratedColumn('identity', { name: 'ID_USUARIO', type: 'number' })
  id_usuario!: number;
  @Column({"name": "NOMBRE", "type": "varchar2", "nullable": false, "length": 100})
  nombre!: string;
  @Column({"name": "CORREO", "type": "varchar2", "nullable": false, "length": 120})
  correo!: string;
  @Column({"name": "HASH_CONTRASENA", "type": "varchar2", "nullable": false, "length": 255, "select": false})
  hash_contrasena!: string;
  @Column({"name": "ROL", "type": "varchar2", "nullable": false, "length": 20})
  rol!: string;
  @Column({"name": "LOGIN_BD", "type": "varchar2", "nullable": true, "length": 128})
  login_bd!: string | null;
  @Column({"name": "ESTADO", "type": "varchar2", "nullable": true, "length": 10})
  estado!: string | null;
}
