import { IsNumber, IsString, IsOptional, Min } from 'class-validator';

export class IPostPagoRequest {
  @IsNumber()
  usuarioId: number;

  @IsNumber()
  @Min(0)
  monto: number;

  @IsString()
  metodoPago: string; // ej: "TARJETA", "EFECTIVO"

  @IsOptional()
  @IsString()
  descripcion?: string;
} 