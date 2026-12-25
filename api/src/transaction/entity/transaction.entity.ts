import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm"
import { User } from "../../user/entity/user.entity.js";
import { Household } from "../../household/entity/household.entity.js";

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  type: 'income' | 'expense'

  @Column({
    type: "numeric",
    precision: 12,
    scale: 2,
    transformer: {
      // เขียนลง DB: number -> ส่งต่อไปเลย pg จัดการเอง
      to: (value: number) => value,
      // อ่านจาก DB: pg ส่งมาเป็น string เช่น "11.12" -> แปลงเป็น number
      from: (value: string | null) => (value === null ? null : Number(value)),
    },
  })
  amount: number;

  @Column({
    type: "text",
    default: null,
    nullable: true
  })
  note: string | null

  @Column({
    name: "occurred_on",
    type: "date"
  })
  occurredOn: string

  @CreateDateColumn({
    name: "created_at",
    type: "timestamptz",
  })
  createdAt: Date

  @ManyToOne(() => User, { nullable: false })
  @JoinColumn({
    name: "created_by"
  })
  createdBy: User

  @ManyToOne(() => Household, { nullable: false })
  @JoinColumn({
    name: "household_id",
  })
  household: Household
}