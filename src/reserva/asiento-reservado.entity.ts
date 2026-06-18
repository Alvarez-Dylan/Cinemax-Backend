import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Unique } from 'typeorm';
import { Reserva } from './reserva.entity';
import { Funcion } from '../funcion/funcion.entity';

// Regla de negocio: un asiento no puede reservarse dos veces en la misma función
@Unique(['funcionId', 'fila', 'columna'])
@Entity('asientos_reservados')
export class AsientoReservado {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reservaId: number;

  @Column()
  funcionId: number;

  @Column()
  fila: number;

  @Column()
  columna: number;

  @ManyToOne(() => Reserva, (reserva) => reserva.asientos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reservaId' })
  reserva: Reserva;

  @ManyToOne(() => Funcion, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'funcionId' })
  funcion: Funcion;
}
