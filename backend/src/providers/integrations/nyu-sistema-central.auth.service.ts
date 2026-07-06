import { Injectable, HttpException, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { AxiosError } from 'axios';

@Injectable()
export class NyuSistemaCentralAuthService {
  private readonly logger = new Logger(NyuSistemaCentralAuthService.name);
  private tokenCache: { token: string; expiresAt: number } | null = null;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  get baseUrl(): string {
    return this.configService.get<string>('NYU_CENTRAL_API_URL')!;
  }

  async obtenerToken(): Promise<string> {
    if (this.tokenCache && this.tokenCache.expiresAt > Date.now()) {
      return this.tokenCache.token;
    }
    const privateKey = this.configService.get<string>('NYU_CENTRAL_PRIVATE_KEY');
    try {
      const { data } = await firstValueFrom(
        this.httpService.post(`${this.baseUrl}/v1/auth/token`, { privateKey }),
      );
      //  confirmar nombre del campo cuando la key funcione (Matrícula usa "token")
      const token = data.token ?? data.access_token;
      // confirmar duración real del token de este sistema (Matrícula dura 60s)
      this.tokenCache = { token, expiresAt: Date.now() + 50 * 1000 };
      return token;
    } catch (error) {
      this.logger.error(`Error auth sistema central: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo autenticar con el sistema de pagos/usuarios', 502);
    }
  }
}