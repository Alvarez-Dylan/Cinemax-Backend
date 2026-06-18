export class AsientoDto {
  fila: number;
  columna: number;
}

export class CreateReservaDto {
  funcionId: number;
  asientos: AsientoDto[];
}
