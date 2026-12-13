'use client'

import { useState, type FormEvent } from 'react'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'

type TransactionType = 'income' | 'expense'

// วันนี้ในรูปแบบ YYYY-MM-DD ตามเวลาเครื่อง (ไม่ใช้ toISOString เพราะเป็น UTC)
function today() {
  const d = new Date()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${mm}-${dd}`
}

export default function TransactionForm() {
  const [type, setType] = useState<TransactionType>('expense')
  const [amount, setAmount] = useState('')
  const [note, setNote] = useState('')
  const [occurredOn, setOccurredOn] = useState(today())
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault() // กันไม่ให้เบราว์เซอร์ reload หน้า
    setSubmitting(true)
    setMessage(null)

    try {
      const body = {
        type,
        amount: Number(amount), // input ส่งค่ามาเป็น string เสมอ ต้องแปลงก่อน
        note: note || undefined, // ไม่กรอก = ไม่ส่ง field นี้
        occurredOn,
      }
      debugger
      const res = await fetch(`${API_URL}/transactions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json',  },
        body: JSON.stringify(body),
      })
      const data = await res.json()

      if (!res.ok) {
        // ตอนนี้แสดงข้อความดิบจาก API ไปก่อน (ข้อ "แสดง error จาก validation" ค่อยทำให้สวย)
        if (!Array.isArray(data.message)) {
          setMessage(JSON.stringify(data.message[0]))
        } else {
          setMessage(JSON.stringify(data.message))
        }
        return
      }

      setMessage(`บันทึกแล้ว id = ${data.id}`)
      setAmount('')
      setNote('')
    } catch (err) {
      // เรียก API ไม่ถึงเลย เช่น API ไม่ได้เปิด หรือโดน CORS บล็อก
      setMessage(`เรียก API ไม่ได้: ${String(err)}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        ประเภท
        <select
          value={type}
          onChange={(e) => setType(e.target.value as TransactionType)}
          className="rounded border p-2"
        >
          <option value="expense">รายจ่าย</option>
          <option value="income">รายรับ</option>
        </select>
      </label>

      <label className="flex flex-col gap-1">
        จำนวนเงิน (บาท)
        <input
          type="number"
          step="0.01"
          min={0.01}
          required
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="rounded border p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        บันทึก (ไม่บังคับ)
        <input
          type="text"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="rounded border p-2"
        />
      </label>

      <label className="flex flex-col gap-1">
        วันที่
        <input
          type="date"
          required
          value={occurredOn}
          onChange={(e) => setOccurredOn(e.target.value)}
          className="rounded border p-2"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="rounded bg-black p-2 text-white disabled:opacity-50"
      >
        {submitting ? 'กำลังบันทึก...' : 'บันทึก'}
      </button>

      {message && <p className="text-sm">{message}</p>}
    </form>
  )
}
