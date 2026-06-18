import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Reserva } from './reserva.entity';
import { AsientoReservado } from './asiento-reservado.entity';
import { Funcion } from '../funcion/funcion.entity';
import { ReservaService } from './reserva.service';
import { ReservaController } from './reserva.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Reserva, AsientoReservado, Funcion])],
  controllers: [ReservaController],
  providers: [ReservaService],
})
export class ReservaModule {}
