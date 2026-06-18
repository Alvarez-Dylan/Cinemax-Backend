import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Funcion } from './funcion.entity';
import { Pelicula } from '../pelicula/pelicula.entity';
import { Sala } from '../sala/sala.entity';
import { FuncionService } from './funcion.service';
import { FuncionController } from './funcion.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Funcion, Pelicula, Sala])],
  controllers: [FuncionController],
  providers: [FuncionService],
})
export class FuncionModule {}
