import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'demanda_biblioteca' }) // tabla nueva, calza con el diagrama
export class DemandaBibliotecaEntity {
  constructor(data?: Partial<DemandaBibliotecaEntity>) {
    if (data) Object.assign(this, data);
  }

  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ type: 'date' })
  fecha!: Date; // 

  @Column({ name: 'bloque_horario' })
  bloqueHorario!: string; // "15:00-17:00"  string directo como devuelve la API

  @Column({ name: 'nivel_demanda' })
  nivelDemanda!: string; // 
}