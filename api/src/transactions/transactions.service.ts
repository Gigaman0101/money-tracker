import { Body, Injectable } from '@nestjs/common';
import type { Transaction as ITransaction } from "./interface/Transaction.js"
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Transaction } from "./transactions.entity.js"
import { CreateTransactionDto } from './dto/create-transaction-dto.js';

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

  async create(data: CreateTransactionDto): Promise<Transaction | null> {
    const transactions = this.transactionsRespository.create(data)
    return this.transactionsRespository.save(transactions);
  }
}
