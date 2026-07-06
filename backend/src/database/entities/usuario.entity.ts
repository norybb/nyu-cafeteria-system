import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'usuario' }) 
export class UsuarioEntity {
  constructor(data?: Partial<UsuarioEntity>) {
    if (data) Object.assign(this, data);
  }

  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  nombre!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column()
  tipo!: string; // 'estudiante' | 'admin' | etc.

  @Column({ type: 'tinyint', default: 1 })
  activo!: boolean;

  @Column({ type: 'tinyint', name: 'es_residente', default: 0 })
  es_residente!: boolean;

  // columnas nuevas para integración real
  @Column({ nullable: true })
  rut?: string; // identificador real del sistema matricula

  @Column({ name: 'usuario_id_externo', nullable: true })
  usuarioIdExterno?: number; // el id que devuelve el sistema de usuarios/matricula
}