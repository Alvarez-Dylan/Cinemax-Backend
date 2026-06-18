import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { AuthModule } from './auth/auth.module';
import { PeliculaModule } from './pelicula/pelicula.module';
import { SalaModule } from './sala/sala.module';
import { FuncionModule } from './funcion/funcion.module';
import { ReservaModule } from './reserva/reserva.module';

import { Usuario } from './auth/usuario.entity';
import { Pelicula } from './pelicula/pelicula.entity';
import { Sala } from './sala/sala.entity';
import { Funcion } from './funcion/funcion.entity';
import { Reserva } from './reserva/reserva.entity';
import { AsientoReservado } from './reserva/asiento-reservado.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
  host: 'localhost',
  port: 5434,
  username: 'postgres',
  password: '0902',
  database: 'cinemax',
  entities: [Usuario, Pelicula, Sala, Funcion, Reserva, AsientoReservado],
  synchronize: true,
    }),
    AuthModule,
    PeliculaModule,
    SalaModule,
    FuncionModule,
    ReservaModule,
  ],
})
export class AppModule {}