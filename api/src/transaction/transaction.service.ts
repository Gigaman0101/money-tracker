import { Body, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from "./entity/transaction.entity.js"
import { CreateTransactionDto } from './dto/create-transaction-dto.js';
import { Summary } from './interface/Summary.js';

@Injectable()
export class TransactionsService {

  constructor(
    @InjectRepository(Transaction)
    private transactionsRespository: Repository<Transaction>
  ) { }

  async findAll(): Promise<Transaction[] | null> {
    return this.transactionsRespository.find({ order: { occurredOn: "DESC" } });
  }

  async findById(id: number): Promise<Transaction | null> {
    return this.transactionsRespository.findOneBy({ id })
  }

  async getSummary(): Promise<Summary> {
    const [summaryQuery] = await this.transactionsRespository.query(`
      SELECT
        COALESCE(SUM(CASE WHEN type = 'income'THEN amount ELSE 0 END), 0) as sum_income,
        COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as sum_expense,
        COALESCE(SUM(
          CASE
            WHEN type = 'income' THEN amount
            WHEN type = 'expense' THEN -amount
            ELSE 0
          END
        ), 0) as balance
      FROM transactions;`);

    return {
      income: Number(summaryQuery.sum_income), 
      expense: Number(summaryQuery.sum_expense),
      balance: Number(summaryQuery.balance)
    }
  }

  async create(data: CreateTransactionDto): Promise<Transaction | null> {
    const transactions = this.transactionsRespository.create(data)
    return this.transactionsRespository.save(transactions);
  }
}
