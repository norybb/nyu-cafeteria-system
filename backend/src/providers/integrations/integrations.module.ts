import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { NyuSistemaCentralAuthService } from './nyu-sistema-central.auth.service';
import { PagosExternosService } from './pagos-externos.service';
import { UsuariosExternosService } from './usuarios-externos.service';
import { MatriculaExternaService } from './matricula-externa.service';

@Module({
  imports: [HttpModule.register({ timeout: 8000 })],
  providers: [
    NyuSistemaCentralAuthService,
    PagosExternosService,
    UsuariosExternosService,
    MatriculaExternaService,
  ],
  exports: [PagosExternosService, UsuariosExternosService, MatriculaExternaService],
})
export class IntegrationsModule {}