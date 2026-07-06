import { Controller, Post, Body, Res, BadRequestException } from '@nestjs/common';
import type { Response } from 'express';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PagosService } from '../../providers/pagos/pagos.service';
import { IPostPagoRequest } from './dto/IPostPagoRequest';

@ApiTags('Pagos')
@Controller('pagos')
export class PagosController {
  constructor(private readonly pagosService: PagosService) {}

  @ApiOperation({
    summary: 'HU15 - Procesar pago',
    description: 'Crea una orden de pago en el sistema central de pagos NYU.',
  })
  @ApiResponse({ status: 200, schema: { example: { status: 'APPROVED', transactionId: 7, referenceId: 'CAF-1720123456-42' } } })
  @Post('procesar')
  async procesarPago(
    @Body() body: IPostPagoRequest,
    @Res() response: Response,
  ): Promise<Response> {
    if (!body.usuarioId || body.monto === undefined || !body.metodoPago) {
      throw new BadRequestException('usuarioId, monto y metodoPago son requeridos');
    }

    const result = await this.pagosService.procesarPago({
      usuarioId: body.usuarioId,
      monto: body.monto,
      metodoPago: body.metodoPago,
      descripcion: body.descripcion,
    });

    return response.status(200).json(result);
  }
}