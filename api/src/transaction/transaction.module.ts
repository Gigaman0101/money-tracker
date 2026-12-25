import { Module } from '@nestjs/common';
import { TransactionsController } from './transaction.controller.js';
import { TransactionsService } from './transaction.service.js';
import { Transaction } from './entity/transaction.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HouseholdModule } from '../household/household.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction]), HouseholdModule],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TypeOrmModule]
})
export class TransactionModule {}
