import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Reserva } from './reserva.entity';
import { AsientoReservado } from './asiento-reservado.entity';
import { Funcion } from '../funcion/funcion.entity';
import { CreateReservaDto } from './dto/create-reserva.dto';

@Injectable()
export class ReservaService {
  constructor(
    @InjectRepository(Reserva)
    private reservaRepo: Repository<Reserva>,
    @InjectRepository(AsientoReservado)
    private asientoRepo: Repository<AsientoReservado>,
    @InjectRepository(Funcion)
    private funcionRepo: Repository<Funcion>,
  ) {}

  // Asientos ocupados de una función (para el mapa gráfico del frontend)
  async obtenerAsientosOcupados(funcionId: number) {
    const funcion = await this.funcionRepo.findOneBy({ id: funcionId });
    if (!funcion) throw new NotFoundException('Función no encontrada');

    const asientos = await this.asientoRepo.findBy({ funcionId });
    return asientos.map((a) => ({ fila: a.fila, columna: a.columna }));
  }

  async crear(usuarioId: number, dto: CreateReservaDto): Promise<Reserva> {
    if (!dto.asientos || dto.asientos.length === 0) {
      throw new BadRequestException('Debe seleccionar al menos un asiento');
    }

    const funcion = await this.funcionRepo.findOne({
      where: { id: +dto.funcionId },
      relations: { pelicula: true, sala: true },
    });
    if (!funcion) throw new NotFoundException('Función no encontrada');

    // Validar que los asientos estén dentro del rango de la sala
    for (const { fila, columna } of dto.asientos) {
      if (fila < 1 || fila > funcion.sala.filas || columna < 1 || columna > funcion.sala.columnas) {
        throw new BadRequestException(`El asiento fila ${fila}, columna ${columna} no existe en esta sala`);
      }
    }

    // Validar que ningún asiento esté ya ocupado
    for (const { fila, columna } of dto.asientos) {
      const ocupado = await this.asientoRepo.findOneBy({ funcionId: +dto.funcionId, fila, columna });
      if (ocupado) throw new BadRequestException(`El asiento fila ${fila}, columna ${columna} ya está reservado`);
    }

    // Crear la reserva
    const reserva = this.reservaRepo.create({ usuarioId, funcionId: +dto.funcionId });
    await this.reservaRepo.save(reserva);

    // Crear los asientos reservados
    const asientos = dto.asientos.map(({ fila, columna }) =>
      this.asientoRepo.create({ reservaId: reserva.id, funcionId: +dto.funcionId, fila, columna }),
    );
    await this.asientoRepo.save(asientos);

    return this.obtenerPorId(reserva.id);
  }

  async obtenerPorId(id: number): Promise<Reserva> {
    return this.reservaRepo.findOne({
      where: { id },
      relations: { funcion: { pelicula: true, sala: true }, asientos: true },
    });
  }

  async listarPorUsuario(usuarioId: number): Promise<Reserva[]> {
    return this.reservaRepo.find({
      where: { usuarioId },
      relations: { funcion: { pelicula: true, sala: true }, asientos: true },
      order: { createdAt: 'DESC' },
    });
  }
}
