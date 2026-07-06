import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class MatriculaExternaService {
  private readonly logger = new Logger(MatriculaExternaService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  private get baseUrl(): string {
    return this.configService.get<string>('MATRICULA_API_URL')!;
  }

  private async obtenerToken(): Promise<string> {
    // Token dura 60s se pide fresco en cada llamada, no se cachea
    const privateKey = this.configService.get<string>('MATRICULA_PRIVATE_KEY');
    try {
      const { data } = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/auth/token`, { privateKey }),
      );
      return data.token; 
    } catch (error) {
      this.logger.error(`Error auth Matrícula: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo autenticar con Matrícula', 502);
    }
  }

  async consultarEstadoEstudiante(rut: string) {
    const token = await this.obtenerToken();
    try {
      //  el body es un string plano (el RUT), no un objeto
      const { data } = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/matricula/estado`, JSON.stringify(rut), {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
      );
      return data; //  confirmar shape del response (¿activo? ¿tipo_usuario?)
    } catch (error) {
      this.logger.error(`Error consultando matrícula: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo consultar el estado del estudiante', 502);
    }
  }
}