import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('households')
export class Household {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: "text",
    nullable: false,
  })
  name: string;

  @CreateDateColumn({
    type: "timestamptz",
    name: "created_at"
  })
  createdAt: Date
}