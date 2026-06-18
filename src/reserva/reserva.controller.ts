import { Controller, Get, Post, Param, Body, UseGuards, Request, ParseIntPipe } from '@nestjs/common';
import { ReservaService } from './reserva.service';
import { CreateReservaDto } from './dto/create-reserva.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/guards/roles.decorator';

@Controller('reserva')
export class ReservaController {
  constructor(private readonly reservaService: ReservaService) {}

  // Ver asientos ocupados de una función (cualquier usuario autenticado)
  @UseGuards(JwtAuthGuard)
  @Get('funcion/:funcionId/asientos')
  asientosOcupados(@Param('funcionId', ParseIntPipe) funcionId: number) {
    return this.reservaService.obtenerAsientosOcupados(funcionId);
  }

  // Ver mis reservas (solo clientes)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('cliente')
  @Get('mis-reservas')
  misReservas(@Request() req) {
    return this.reservaService.listarPorUsuario(req.user.id);
  }

  // Crear reserva (solo clientes)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('cliente')
  @Post()
  crear(@Request() req, @Body() dto: CreateReservaDto) {
    return this.reservaService.crear(req.user.id, dto);
  }
}
