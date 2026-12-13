import { Body, Controller, Get, HttpException, HttpStatus, NotFoundException, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { TransactionsService } from './transactions.service.js';
import { CreateTransactionDto } from './dto/create-transaction-dto.js';
import { Transaction } from './transactions.entity.js';
import { Summary } from './interface/Summary.js';

@Controller('transactions')
export class TransactionsController {

  constructor(private transactionService: TransactionsService) { }

  @Get()
  findAll() {
    return this.transactionService.findAll();
  }

  @Get('summary')
  async getSummary(): Promise<Summary> {
    return await this.transactionService.getSummary();
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<Transaction | null> {
    const transactions = await this.transactionService.findById(id);
    console.log("transactions: ", transactions)
    if (!transactions) {
      throw new NotFoundException()
    }
    return transactions
  }

  @Post()
  create(@Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionService.create(createTransactionDto);
  }
}
