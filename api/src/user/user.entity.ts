import { Exclude } from "class-transformer";
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from "typeorm";

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number

  @Column({
    type: "text",
    unique: true,
    nullable: false
  })
  email: string

  @Column({
    type: "text",
    name: "password_hash",
    nullable: true
  })
  @Exclude()
  passwordHash: string | null

  @Column({
    type: "text",
    nullable: false
  })
  name: string

  @CreateDateColumn({
    type: "timestamptz",
    name: "created_at"
  })
  createdAt: Date

   constructor(partial: Partial<User>) {
    Object.assign(this, partial);
  }
}