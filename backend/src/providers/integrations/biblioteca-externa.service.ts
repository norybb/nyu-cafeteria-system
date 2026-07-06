import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

interface DemandaBibliotecaDto {
  fecha: string;
  bloque_horario: string;
  nivel_demanda: string;
}

@Injectable()
export class BibliotecaExternaService {
  private readonly logger = new Logger(BibliotecaExternaService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private get baseUrl(): string {
    return this.configService.get<string>('BIBLIOTECA_API_URL')!;
  }

  async consultarDemanda(fecha: string, bloqueHorario?: string): Promise<DemandaBibliotecaDto[]> {
    try {
      const params: Record<string, string> = { fecha };
      if (bloqueHorario) params['bloque_horario'] = bloqueHorario;

      const { data } = await firstValueFrom(
        this.httpService.get(`${this.baseUrl}/sistema-de-cafeteria/demanda`, { params }),
      );
      return data;
    } catch (error) {
      this.logger.error(`Error consultando demanda biblioteca: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo consultar la demanda de biblioteca', 502);
    }
  }
}