import { Body, Controller, Get, HttpException, HttpStatus, NotFoundException, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { TransactionsService } from './transactions.service.js';
import { CreateTransactionDto } from './dto/create-transaction-dto.js';
import { Transaction } from './transactions.entity.js';

@Controller('transactions')
export class TransactionsController {

  constructor(private transactionService: TransactionsService) { }

  @Get()
  findAll() {
    return this.transactionService.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number): Promise<Transaction | null> {
    // try {
    const transactions = await this.transactionService.findById(id);
    console.log("transactions: ", transactions)
    if (!transactions) {
      // throw new HttpException('id not found', HttpStatus.NOT_FOUND);
      throw new NotFoundException()
    }
    return transactions
    // } catch (err) {
    //   throw err
    // }
  }

  @Post()
  create(@Body() createTransactionDto: CreateTransactionDto) {
    return this.transactionService.create(createTransactionDto);
  }
}
