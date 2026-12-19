import { IsDateString, IsEnum, IsIn, IsNumber, IsOptional, IsPositive, IsString } from 'class-validator'
export class CreateTransactionDto {
  @IsString()
  @IsIn(['income', 'expense'])
  type: 'income' | 'expense'

  @IsNumber({
    maxDecimalPlaces: 2,
  })
  @IsPositive({
    message: "กรุณากรอก ตัวเลขมากกว่า 0"
  })
  amount: number;

  @IsString()
  @IsOptional()
  note: string

  @IsDateString()
  occurredOn: string
}