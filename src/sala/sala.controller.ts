import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, ParseIntPipe } from '@nestjs/common';
import { SalaService } from './sala.service';
import { CreateSalaDto } from './dto/create-sala.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/guards/roles.decorator';

// Todas las rutas de salas son solo para admin
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('admin')
@Controller('sala')
export class SalaController {
  constructor(private readonly salaService: SalaService) {}

  @Get()
  listar() {
    return this.salaService.listar();
  }

  @Get(':id')
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.salaService.obtenerPorId(id);
  }

  @Post()
  crear(@Body() dto: CreateSalaDto) {
    return this.salaService.crear(dto);
  }

  @Put(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateSalaDto>) {
    return this.salaService.actualizar(id, dto);
  }

  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.salaService.eliminar(id);
  }
}
