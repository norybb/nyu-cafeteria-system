import { Injectable, HttpException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PagoEntity } from '../../database/entities/pago.entity';
import { PagosExternosService } from '../integrations/pagos-externos.service';

@Injectable()
export class PagosService {
  private readonly logger = new Logger(PagosService.name);

  constructor(
    @InjectRepository(PagoEntity)
    private readonly pagoRepository: Repository<PagoEntity>,
    private readonly pagosExternosService: PagosExternosService,
  ) {}

  async procesarPago(data: {
    usuarioId: number;
    monto: number;
    metodoPago: string;
    descripcion?: string;
  }): Promise<{ status: 'APPROVED' | 'REJECTED' | 'PENDING'; transactionId: number; referenceId: string; mensaje?: string }> {

    if (!data.monto || data.monto <= 0) {
      throw new HttpException('Monto inválido', 400);
    }

    // generar un referenceId propio
    const referenceId = `CAF-${Date.now()}-${data.usuarioId}`;

    // guardar registro local en estado PENDING
    const pagoLocal = this.pagoRepository.create({
      montoTotal: data.monto,
      metodoPago: data.metodoPago,
      estado: 'PENDING',
      referenceId,
      usuarioId: data.usuarioId,
      fechaTransaccion: new Date(),
    });
    await this.pagoRepository.save(pagoLocal);

    // llamar a la API real del sistema de pagos
    try {
      const respuesta = await this.pagosExternosService.crearOrdenPago({
        referenceId,
        amount: data.monto,
        paymentMethod: data.metodoPago,
        description: data.descripcion ?? `Pedido cafetería usuario ${data.usuarioId}`,
      });

      // actualizar registro local con la respuesta real
      pagoLocal.estado = respuesta.estado ?? respuesta.status ?? 'APPROVED';
      pagoLocal.ordenPagoIdExterno = respuesta.referenceId ?? respuesta.orden_pago_id;
      await this.pagoRepository.save(pagoLocal);

      return {
        status: pagoLocal.estado as 'APPROVED' | 'REJECTED',
        transactionId: pagoLocal.id,
        referenceId,
      };

    } catch (error) {
      // si la API externa falla, marcamos el pago como REJECTED en nuestro registro
      pagoLocal.estado = 'REJECTED';
      await this.pagoRepository.save(pagoLocal);
      this.logger.error(`Pago rechazado por error externo: ${(error as Error).message}`);
      throw new HttpException('No se pudo procesar el pago con el sistema externo', 502);
    }
  }
}