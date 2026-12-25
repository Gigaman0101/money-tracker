import { Body, ForbiddenException, Injectable, NotFoundException, Req } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateTransactionDto } from './dto/create-transaction-dto.js';
import { Summary } from './interface/Summary.js';
import { Transaction } from "./entity/transaction.entity.js"
import { HouseMember } from '../household/entity/house-member.entity.js';
import { AuthRequest } from '../auth/interface/jwt-payload.js';

@Injectable()
export class TransactionsService {

  constructor(
    @InjectRepository(Transaction)
    private transactionsRespository: Repository<Transaction>,

    @InjectRepository(HouseMember)
    private houseMemberRespository: Repository<HouseMember>
  ) { }

  private async getHouseholdId(userId: number): Promise<number> {
    const member = await this.houseMemberRespository.findOne({
      where: {
        user: { id: userId }
      },
      relations: { household: true }
    })
    if (!member) throw new ForbiddenException('ไม่ได้เป็นสมาชิกของบ้านนี้')

    return member.household.id
  }

  async findAll(userId: number): Promise<Transaction[] | null> {
    const householdId = await this.getHouseholdId(userId)
    return this.transactionsRespository.find({ where: { household: { id: householdId } }, order: { occurredOn: "DESC" } });
  }

  async findById(id: number, userId: number): Promise<Transaction | null> {
    const householdId = await this.getHouseholdId(userId)
    const transaction = await this.transactionsRespository.findOneBy({ id, household: { id: householdId } })
    if (!transaction) {
      throw new NotFoundException()
    }
    return transaction
  }

  async getSummary(userId: number): Promise<Summary> {
    const householdId = await this.getHouseholdId(userId)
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
      FROM transactions
      WHERE household_id = $1
      ;`, [householdId]);

    return {
      income: Number(summaryQuery.sum_income),
      expense: Number(summaryQuery.sum_expense),
      balance: Number(summaryQuery.balance)
    }
  }

  async create(data: CreateTransactionDto, userId: number): Promise<Transaction | null> {
    const householdId = await this.getHouseholdId(userId)

    const transactionPayload = { ...data, createdBy: { id: userId }, household: { id: householdId } }

    const transactions = this.transactionsRespository.create(transactionPayload)
    return this.transactionsRespository.save(transactions);
  }
}
