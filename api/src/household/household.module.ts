import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Household } from "./entity/household.entity.js";
import { HouseMember } from "./entity/house-member.entity.js";

@Module({
  imports: [TypeOrmModule.forFeature([Household, HouseMember])],
  exports: [TypeOrmModule]
})
export class HouseholdModule {}