import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, UseGuards, UseInterceptors,
  UploadedFile, ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { PeliculaService } from './pelicula.service';
import { CreatePeliculaDto } from './dto/create-pelicula.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/guards/roles.decorator';

const posterStorage = diskStorage({
  destination: join(__dirname, '..', '..', 'uploads'),
  filename: (req, file, cb) => {
    const name = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extname(file.originalname)}`;
    cb(null, name);
  },
});

@Controller('pelicula')
export class PeliculaController {
  constructor(private readonly peliculaService: PeliculaService) {}

  // Rutas públicas — sin auth
  @Get()
  listar(@Query('titulo') titulo?: string, @Query('genero') genero?: string) {
    return this.peliculaService.listar(titulo, genero);
  }

  @Get(':id')
  obtenerPorId(@Param('id', ParseIntPipe) id: number) {
    return this.peliculaService.obtenerPorId(id);
  }

  // Rutas solo para admin
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Post()
  @UseInterceptors(FileInterceptor('imagenPoster', { storage: posterStorage }))
  crear(@Body() dto: CreatePeliculaDto, @UploadedFile() file?: Express.Multer.File) {
    return this.peliculaService.crear(dto, file?.filename);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Put(':id')
  @UseInterceptors(FileInterceptor('imagenPoster', { storage: posterStorage }))
  actualizar(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreatePeliculaDto>,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    return this.peliculaService.actualizar(id, dto, file?.filename);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @Delete(':id')
  eliminar(@Param('id', ParseIntPipe) id: number) {
    return this.peliculaService.eliminar(id);
  }
}
