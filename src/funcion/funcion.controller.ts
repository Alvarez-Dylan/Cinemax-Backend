import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, ParseIntPipe } from '@nestjs/common';
import { FuncionService } from './funcion.service';
import { CreateFuncionDto } from './dto/create-funcion.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/guards/roles.decorator';

@Controller('funcion')
export class FuncionController {
  constructor(private readonly funcionService: FuncionService) {}

  // Rutas públicas
  @Get()
  listar() {
    return this.funcionService.listar();
  }

  @Get(':id')
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.funcionService.obtenerPorId(id);
  }

  // Rutas solo para admin
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  crear(@Body() dto: CreateFuncionDto) {
    return this.funcionService.crear(dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Put(':id')
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: Partial<CreateFuncionDto>) {
    return this.funcionService.actualizar(id, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.funcionService.eliminar(id);
  }
}
