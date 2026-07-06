import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class ResidenciaExternaService {
  private readonly logger = new Logger(ResidenciaExternaService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private get baseUrl(): string {
    return this.configService.get<string>('RESIDENCIA_API_URL')!;
  }

  private get apiKey(): string {
    return this.configService.get<string>('RESIDENCIA_API_KEY')!;
  }

  async verificarResidencia(rut: string): Promise<boolean> {
    try {
      const { data } = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/asignaciones/verificar-residencia/${rut}`, {
          headers: { Authorization: `Bearer ${this.apiKey}` },
        }),
      );
      // devuelve true o false directamente
      return data === true || data === 'true';
    } catch (error) {
      const err = error as AxiosError;
      if (err.response?.status === 404) return false; // no es residente
      this.logger.error(`Error verificando residencia: ${err.message}`);
      throw new HttpException('No se pudo verificar la residencia', 502);
    }
  }
}