import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sala } from './sala.entity';
import { CreateSalaDto } from './dto/create-sala.dto';

@Injectable()
export class SalaService {
  constructor(
    @InjectRepository(Sala)
    private salaRepo: Repository<Sala>,
  ) {}

  private _conCapacidad(sala: Sala) {
    return { ...sala, capacidad: sala.filas * sala.columnas };
  }

  async listar() {
    const salas = await this.salaRepo.find({ order: { nombre: 'ASC' } });
    return salas.map(this._conCapacidad);
  }

  async obtenerPorId(id: number) {
    const sala = await this.salaRepo.findOneBy({ id });
    if (!sala) throw new NotFoundException('Sala no encontrada');
    return this._conCapacidad(sala);
  }

  async crear(dto: CreateSalaDto) {
    const existe = await this.salaRepo.findOneBy({ nombre: dto.nombre });
    if (existe) throw new BadRequestException('Ya existe una sala con ese nombre');

    const sala = this.salaRepo.create(dto);
    await this.salaRepo.save(sala);
    return this._conCapacidad(sala);
  }

  async actualizar(id: number, dto: Partial<CreateSalaDto>) {
    const sala = await this.salaRepo.findOneBy({ id });
    if (!sala) throw new NotFoundException('Sala no encontrada');

    Object.assign(sala, dto);
    await this.salaRepo.save(sala);
    return this._conCapacidad(sala);
  }

  async eliminar(id: number): Promise<void> {
    const sala = await this.salaRepo.findOneBy({ id });
    if (!sala) throw new NotFoundException('Sala no encontrada');
    await this.salaRepo.remove(sala);
  }
}
