import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Funcion } from './funcion.entity';
import { Pelicula } from '../pelicula/pelicula.entity';
import { Sala } from '../sala/sala.entity';
import { CreateFuncionDto } from './dto/create-funcion.dto';

@Injectable()
export class FuncionService {
  constructor(
    @InjectRepository(Funcion)
    private funcionRepo: Repository<Funcion>,
    @InjectRepository(Pelicula)
    private peliculaRepo: Repository<Pelicula>,
    @InjectRepository(Sala)
    private salaRepo: Repository<Sala>,
  ) {}

  // Verifica que no haya funciones superpuestas en la misma sala
  private async _verificarSuperposicion(
    salaId: number,
    fechaHora: Date,
    duracionMinutos: number,
    excluirId?: number,
  ): Promise<boolean> {
    const inicio = new Date(fechaHora);
    const fin = new Date(inicio.getTime() + duracionMinutos * 60 * 1000);

    const where: any = { salaId };
    if (excluirId) where.id = Not(excluirId);

    const funciones = await this.funcionRepo.find({
      where,
      relations: { pelicula: true },
    });

    for (const f of funciones) {
      const fInicio = new Date(f.fechaHora);
      const fFin = new Date(fInicio.getTime() + f.pelicula.duracion * 60 * 1000);
      if (inicio < fFin && fin > fInicio) return true;
    }
    return false;
  }

  async listar(): Promise<Funcion[]> {
    return this.funcionRepo.find({
      relations: { pelicula: true, sala: true },
      order: { fechaHora: 'ASC' },
    });
  }

  async obtenerPorId(id: number): Promise<Funcion> {
    const funcion = await this.funcionRepo.findOne({
      where: { id },
      relations: { pelicula: true, sala: true },
    });
    if (!funcion) throw new NotFoundException('Función no encontrada');
    return funcion;
  }

  async crear(dto: CreateFuncionDto): Promise<Funcion> {
    const pelicula = await this.peliculaRepo.findOneBy({ id: +dto.peliculaId });
    if (!pelicula) throw new NotFoundException('Película no encontrada');

    const sala = await this.salaRepo.findOneBy({ id: +dto.salaId });
    if (!sala) throw new NotFoundException('Sala no encontrada');

    const haySuper = await this._verificarSuperposicion(
      +dto.salaId,
      new Date(dto.fechaHora),
      pelicula.duracion,
    );
    if (haySuper) throw new BadRequestException('Ya existe una función en esa sala en ese horario');

    const funcion = this.funcionRepo.create({ ...dto, fechaHora: new Date(dto.fechaHora) });
    await this.funcionRepo.save(funcion);
    return this.obtenerPorId(funcion.id);
  }

  async actualizar(id: number, dto: Partial<CreateFuncionDto>): Promise<Funcion> {
    const funcion = await this.funcionRepo.findOne({
      where: { id },
      relations: { pelicula: true },
    });
    if (!funcion) throw new NotFoundException('Función no encontrada');

    const nuevaPeliculaId = dto.peliculaId ? +dto.peliculaId : funcion.peliculaId;
    const nuevaSalaId     = dto.salaId     ? +dto.salaId     : funcion.salaId;
    const nuevaFechaHora  = dto.fechaHora  ? new Date(dto.fechaHora) : funcion.fechaHora;

    const pelicula = await this.peliculaRepo.findOneBy({ id: nuevaPeliculaId });
    if (!pelicula) throw new NotFoundException('Película no encontrada');

    const sala = await this.salaRepo.findOneBy({ id: nuevaSalaId });
    if (!sala) throw new NotFoundException('Sala no encontrada');

    const haySuper = await this._verificarSuperposicion(nuevaSalaId, nuevaFechaHora, pelicula.duracion, id);
    if (haySuper) throw new BadRequestException('Ya existe una función en esa sala en ese horario');

    Object.assign(funcion, {
      peliculaId: nuevaPeliculaId,
      salaId: nuevaSalaId,
      fechaHora: nuevaFechaHora,
      precio: dto.precio ?? funcion.precio,
    });

    await this.funcionRepo.save(funcion);
    return this.obtenerPorId(funcion.id);
  }

  async eliminar(id: number): Promise<void> {
    const funcion = await this.funcionRepo.findOneBy({ id });
    if (!funcion) throw new NotFoundException('Función no encontrada');
    await this.funcionRepo.remove(funcion);
  }
}
