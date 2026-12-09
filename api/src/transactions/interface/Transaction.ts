export interface Transaction {
  id: number;
  type: 'income' | 'expense'
  amount: number;
  note: string
  occurredOn: string
}