import { Body, Controller, Get, HttpException, HttpStatus, NotFoundException, Param, ParseIntPipe, Post, Query, Req, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transaction.service.js';
import { CreateTransactionDto } from './dto/create-transaction-dto.js';
import { Transaction } from './entity/transaction.entity.js';
import { Summary } from './interface/Summary.js';
import { AuthGuard } from '../auth/auth.guard.js';
import type { AuthRequest } from '../auth/interface/jwt-payload.js';

@Controller('transactions')
@UseGuards(AuthGuard)
export class TransactionsController {

  constructor(private transactionService: TransactionsService) { }

  @Get()
  findAll(@Req() req: AuthRequest) {
    return this.transactionService.findAll(req.user.sub);
  }

  @Get('summary')
  async getSummary(@Req() req: AuthRequest): Promise<Summary> {
    return await this.transactionService.getSummary(req.user.sub);
  }

  @Get(':id')
  async findById(@Param('id', ParseIntPipe) id: number, @Req() req: AuthRequest): Promise<Transaction | null> {
    const transactions = await this.transactionService.findById(id, req.user.sub);
    return transactions
  }

  @Post()
  async create(@Body() createTransactionDto: CreateTransactionDto, @Req() req: AuthRequest) {
    return await this.transactionService.create({ ...createTransactionDto }, req.user.sub);
  }
}
