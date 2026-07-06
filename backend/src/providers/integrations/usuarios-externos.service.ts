import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';
import { NyuSistemaCentralAuthService } from './nyu-sistema-central.auth.service';

@Injectable()
export class UsuariosExternosService {
  private readonly logger = new Logger(UsuariosExternosService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly authService: NyuSistemaCentralAuthService,
  ) {}

  async obtenerEstudiante(id: string | number) {
    const token = await this.authService.obtenerToken();
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.authService.baseUrl}/v1/users/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      );
      return data;
    } catch (error) {
      this.logger.error(`Error obteniendo estudiante: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo obtener el estudiante', 502);
    }
  }
}