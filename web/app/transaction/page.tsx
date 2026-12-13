import { Summary } from "@/types/Summary"

// type Props = {}

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'

const New12 = async ({ }) => {

  const summary = await fetch(`${API_URL}/transactions/summary`, {
    method: "GET",
  })
  const data: Summary = await summary.json()

  return (
    <div>
      สรุปผล
      <div>
        รายรับ: {data.income.toFixed(2)}
        รายจ่าย: {data.expense.toFixed(2)}
        คงเหลือ: {data.balance.toFixed(2)}
      </div>
    </div>
  )
}

export default New12;