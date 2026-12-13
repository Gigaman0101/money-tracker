import TransactionForm from './TransactionForm'

// Server Component (ไม่มี "use client") แค่วางโครงหน้า
// ส่วนที่ต้องโต้ตอบกับผู้ใช้แยกไปไว้ใน TransactionForm (Client Component)
export default function NewTransactionPage() {
  return (
    <main className="mx-auto w-full max-w-md p-6">
      <h1 className="mb-6 text-2xl font-bold">เพิ่มรายการ</h1>
      <TransactionForm />
    </main>
  )
}
