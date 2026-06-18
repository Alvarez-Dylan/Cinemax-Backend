import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Verifica que el request tenga un JWT válido
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
