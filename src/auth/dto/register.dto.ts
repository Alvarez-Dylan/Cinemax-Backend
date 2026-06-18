export class RegisterDto {
  nombre: string;
  email: string;
  password: string;
  role?: string; // 'admin' | 'cliente'
}
