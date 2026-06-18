import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Funcion } from '../funcion/funcion.entity';

@Entity('peliculas')
export class Pelicula {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  titulo: string;

  @Column('text')
  sinopsis: string;

  @Column()
  genero: string;

  // Duración en minutos
  @Column()
  duracion: number;

  // Ej: G, PG, PG-13, R
  @Column()
  clasificacion: string;

  @Column({ nullable: true })
  imagenPoster: string;

  @OneToMany(() => Funcion, (funcion) => funcion.pelicula)
  funciones: Funcion[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
