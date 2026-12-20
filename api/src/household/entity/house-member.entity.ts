import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from "typeorm";
import { Household } from "./household.entity.js";
import { User } from "../../user/entity/user.entity.js";

@Entity('house_members')
@Unique(["household", "user"])
export class HouseMember {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Household, { onDelete: 'CASCADE' })
  @JoinColumn({ name: "household_id" })
  household: Household;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: "user_id" })
  user: User;
}