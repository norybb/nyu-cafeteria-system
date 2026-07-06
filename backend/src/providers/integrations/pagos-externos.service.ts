import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { NyuSistemaCentralAuthService } from './nyu-sistema-central.auth.service';

@Injectable()
export class PagosExternosService {
  private readonly logger = new Logger(PagosExternosService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly authService: NyuSistemaCentralAuthService,
  ) {}

  async crearOrdenPago(dto: {
    referenceId: string;
    amount: number;
    paymentMethod: string;
    description?: string;
  }) {
    const token = await this.authService.obtenerToken();
    const body = { ...dto, originService: 'CAFETERIA' };
    try {
      const { data } = await firstValueFrom(
        this.httpService.post(`${this.authService.baseUrl}/v1/payments/orders`, body, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return data;
    } catch (error) {
      this.logger.error(`Error creando orden: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo crear la orden de pago', 502);
    }
  }

  async consultarPago(referenceId: string) {
    const token = await this.authService.obtenerToken();
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.authService.baseUrl}/v1/payments/${referenceId}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return data;
    } catch (error) {
      this.logger.error(`Error consultando pago: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo consultar el pago', 502);
    }
  }
}