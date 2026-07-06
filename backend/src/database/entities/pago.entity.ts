import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'pago' }) 
export class PagoEntity {
  constructor(data?: Partial<PagoEntity>) {
    if (data) Object.assign(this, data);
  }

  @PrimaryGeneratedColumn()
  id!: number;

  @Column('decimal', { name: 'monto_total', precision: 10, scale: 2 })
  montoTotal!: number;

  @Column({ name: 'metodo_pago' })
  metodoPago!: string;

  @Column()
  estado!: string; // 'PENDING' o 'APPROVED' o 'REJECTED'

  @Column({ name: 'fecha_transaccion', nullable: true })
  fechaTransaccion!: Date;

  @Column({ name: 'referencia_origen', nullable: true })
  referenciaOrigen?: string;

  // columnas nuevas para integración real
  @Column({ name: 'reference_id', nullable: true })
  referenceId?: string; 

  @Column({ name: 'orden_pago_id_externo', nullable: true })
  ordenPagoIdExterno?: string;
  
  @Column({ name: 'usuario_id', nullable: true })
  usuarioId?: number;
}