import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Pelicula } from './pelicula.entity';
import { CreatePeliculaDto } from './dto/create-pelicula.dto';

@Injectable()
export class PeliculaService {
  constructor(
    @InjectRepository(Pelicula)
    private peliculaRepo: Repository<Pelicula>,
  ) {}

  async listar(titulo?: string, genero?: string): Promise<Pelicula[]> {
    const where: any = {};
    if (titulo) where.titulo = Like(`%${titulo}%`);
    if (genero) where.genero = genero;

    return this.peliculaRepo.find({ where, order: { createdAt: 'DESC' } });
  }

  async obtenerPorId(id: number): Promise<Pelicula> {
    const pelicula = await this.peliculaRepo.findOne({
      where: { id },
      relations: { funciones: { sala: true } },
      order: { funciones: { fechaHora: 'ASC' } },
    });
    if (!pelicula) throw new NotFoundException('Película no encontrada');
    return pelicula;
  }

  async crear(dto: CreatePeliculaDto, imagenPoster?: string): Promise<Pelicula> {
    const pelicula = this.peliculaRepo.create({ ...dto, imagenPoster });
    return this.peliculaRepo.save(pelicula);
  }

  async actualizar(id: number, campos: Partial<CreatePeliculaDto>, imagenPoster?: string): Promise<Pelicula> {
    const pelicula = await this.peliculaRepo.findOneBy({ id });
    if (!pelicula) throw new NotFoundException('Película no encontrada');

    Object.assign(pelicula, campos);
    if (imagenPoster) pelicula.imagenPoster = imagenPoster;

    return this.peliculaRepo.save(pelicula);
  }

  async eliminar(id: number): Promise<void> {
    const pelicula = await this.peliculaRepo.findOneBy({ id });
    if (!pelicula) throw new NotFoundException('Película no encontrada');
    await this.peliculaRepo.remove(pelicula);
  }
}
