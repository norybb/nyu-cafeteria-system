import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { UsuarioEntity } from 'src/database/entities/usuario.entity';
import { IPostUsuarioRequest } from 'src/controllers/usuarios/dto/IPostUsuarioRequest';
import { IPutUsuarioRequest } from 'src/controllers/usuarios/dto/IPutUsuarioRequest';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectRepository(UsuarioEntity)
    private readonly usuarioRepository: Repository<UsuarioEntity>,
  ) {}

  public async getAll(): Promise<UsuarioEntity[]> {
    return await this.usuarioRepository.find();
  }

  public async getOne(id: number): Promise<UsuarioEntity | null> {
    return await this.usuarioRepository
      .createQueryBuilder('usuario')
      .where('usuario.id = :id', { id })
      .getOne();
  }

  public async findByEmail(email: string): Promise<UsuarioEntity | null> {
    return await this.usuarioRepository.findOneBy({ email });
  }

  public async create(data: IPostUsuarioRequest): Promise<UsuarioEntity> {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const item = this.usuarioRepository.create({ ...data, password: hashedPassword });
    return await this.usuarioRepository.save(item);
  }

  public async update(id: number, data: IPutUsuarioRequest) {
    const result = await this.usuarioRepository.update(id, data);
    if (result.affected === 0) return undefined;
    return result;
  }

  public async delete(id: number) {
    const result = await this.usuarioRepository.delete(id);
    if (result.affected === 0) return undefined;
    return result;
  }
}
