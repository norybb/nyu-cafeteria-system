import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { NyuSistemaCentralAuthService } from './nyu-sistema-central.auth.service';
import { PagosExternosService } from './pagos-externos.service';
import { UsuariosExternosService } from './usuarios-externos.service';
import { MatriculaExternaService } from './matricula-externa.service';
import { ResidenciaExternaService } from './residencia-externa.service';
import { BibliotecaExternaService } from './biblioteca-externa.service';

@Module({
  imports: [HttpModule.register({ timeout: 8000 })],
  providers: [
    NyuSistemaCentralAuthService,
    PagosExternosService,
    UsuariosExternosService,
    MatriculaExternaService,
    ResidenciaExternaService,
    BibliotecaExternaService,
  ],
  exports: [
    PagosExternosService,
    UsuariosExternosService,
    MatriculaExternaService,
    ResidenciaExternaService,
    BibliotecaExternaService,
  ],
})
export class IntegrationsModule {}