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
      //  hay que confirmar que nombra usa en el campo
      const token = data.token ?? data.access_token;
      // acá confirmar tambien la duración del token
      this.tokenCache = { token, expiresAt: Date.now() + 50 * 1000 };
      return token;
    } catch (error) {
      this.logger.error(`Error auth sistema central: ${(error as AxiosError).message}`);
      throw new HttpException('No se pudo autenticar con el sistema de pagos/usuarios', 502);
    }
  }
}