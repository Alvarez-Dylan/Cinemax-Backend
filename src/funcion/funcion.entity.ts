import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Pelicula } from '../pelicula/pelicula.entity';
import { Sala } from '../sala/sala.entity';
import { Reserva } from '../reserva/reserva.entity';

@Entity('funciones')
export class Funcion {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  peliculaId: number;

  @Column()
  salaId: number;

  // Almacenado como ISO 8601
  @Column('timestamp')
  fechaHora: Date;

  @Column('float')
  precio: number;

  @ManyToOne(() => Pelicula, (pelicula) => pelicula.funciones, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'peliculaId' })
  pelicula: Pelicula;

  @ManyToOne(() => Sala, (sala) => sala.funciones, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'salaId' })
  sala: Sala;

  @OneToMany(() => Reserva, (reserva) => reserva.funcion)
  reservas: Reserva[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
