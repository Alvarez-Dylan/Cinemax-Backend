import { Injectable, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
// eslint-disable-next-line @typescript-eslint/no-require-imports
const sha1 = require('sha1');
import { Usuario } from './usuario.entity';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario)
    private usuarioRepo: Repository<Usuario>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const existe = await this.usuarioRepo.findOne({ where: { email: dto.email } });
    if (existe) throw new BadRequestException('El email ya está registrado');

    const usuario = this.usuarioRepo.create({
      nombre: dto.nombre,
      email: dto.email,
      password: sha1(dto.password),
      role: dto.role || 'cliente',
    });

    await this.usuarioRepo.save(usuario);

    const token = this._generarToken(usuario);
    return {
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, role: usuario.role },
    };
  }

  async login(dto: LoginDto) {
    const usuario = await this.usuarioRepo
      .createQueryBuilder('u')
      .addSelect('u.password')
      .where('u.email = :email', { email: dto.email })
      .getOne();

    if (!usuario || usuario.password !== sha1(dto.password)) {
      throw new UnauthorizedException('Credenciales incorrectas');
    }

    const token = this._generarToken(usuario);
    return {
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, role: usuario.role },
    };
  }

  private _generarToken(usuario: Usuario) {
    return this.jwtService.sign({
      id: usuario.id,
      email: usuario.email,
      nombre: usuario.nombre,
      role: usuario.role,
    });
  }
}
