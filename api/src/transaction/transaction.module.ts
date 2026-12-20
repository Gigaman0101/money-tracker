import { Module } from '@nestjs/common';
import { TransactionsController } from './transaction.controller.js';
import { TransactionsService } from './transaction.service.js';
import { Transaction } from './entity/transaction.entity.js';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([Transaction])],
  controllers: [TransactionsController],
  providers: [TransactionsService],
  exports: [TypeOrmModule]
})
export class TransactionModule {}
