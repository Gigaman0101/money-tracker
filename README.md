# money-tracker

แอปบันทึกรายรับรายจ่ายส่วนตัว (โปรเจกต์ฝึก Backend)

- `api/` NestJS + TypeORM + Postgres (port 3000)
- `web/` Next.js App Router (port 3001)

## วิธีรัน

### สิ่งที่ต้องมีก่อน

- Node.js 22 ขึ้นไป
- Docker Desktop (ใช้รัน Postgres)

### 1. ตั้งค่า env ของ API

```bash
cd api
cp .env.example .env
```

แก้ค่าใน `api/.env` ได้ตามต้องการ (ค่าตัวอย่างใช้ได้เลย) โดย `DATABASE_PORT` คือ port ฝั่งเครื่องเราที่ต่อเข้า Postgres ใน Docker

### 2. เปิด Postgres

```bash
# อยู่ใน api/
docker compose up -d
```

เช็กว่าขึ้นแล้ว: `docker compose ps` ต้องเห็น `postgres` สถานะ running
(ตารางไม่ต้องสร้างเอง ตอน API เริ่ม TypeORM จะสร้างให้ เพราะเปิด `synchronize: true` ไว้ ใช้ตอน dev เท่านั้น)

### 3. รัน API

```bash
# อยู่ใน api/
npm install
npm run start:dev
```

เปิด http://localhost:3000/transactions ต้องได้ `[]` (หรือรายการที่มีอยู่)

### 4. รันหน้าเว็บ (เปิดอีก terminal)

```bash
cd web
npm install
npm run dev
```

- หน้าเพิ่มรายการ: http://localhost:3001/transaction/new
- หน้ารายการพร้อมยอดรวม: http://localhost:3001/transaction

หน้าเว็บเรียก API ที่ `http://localhost:3000` เป็นค่าเริ่มต้น ถ้า API อยู่ที่อื่นให้สร้าง `web/.env.local` ใส่ `NEXT_PUBLIC_API_URL=...`
API เปิด CORS ให้เฉพาะ `http://localhost:3001` ถ้าเปลี่ยน port ของเว็บต้องแก้ `api/src/main.ts` ด้วย

### ปิด

```bash
# ใน api/
docker compose down      # ปิด Postgres (ข้อมูลยังอยู่ใน volume)
docker compose down -v   # ปิดและลบข้อมูลทิ้งทั้งหมด
```

## ออกแบบตาราง (ร่างแรก ก่อนทำ entity)

```sql
CREATE TABLE transactions (
  id int PRIMARY KEY,
  type VARCHAR(255),
  amount NUMERIC(12, 2),
  note VARCHAR(255),
  occurred_on DATE,
  create_at DATE
);

CREATE TABLE users (
id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
email VARCHAR(256) NOT NULL UNIQUE,
password_hash TEXT NULL,
name VARCHAR(256) NOT NULL,
created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE households (
id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
name VARCHAR(256) NOT NULL,
created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE household_members (
id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
household_id INTEGER NOT NULL REFERENCES households(id) ON DELETE CASCADE,
user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
CONSTRAINT uq_household_user UNIQUE (household_id, user_id)
)
```

## ทำไม amount ถึงออกมาเป็น string

**สาเหตุ:** Postgres เก็บ `NUMERIC(12,2)` แบบแม่นยำทุกหลัก แต่ `number` ของ JavaScript เป็น floating point (binary) ซึ่งเก็บทศนิยมบางตัวไม่ได้เป๊ะ driver `pg` (ที่ TypeORM ใช้คุยกับ Postgres) เลยเลือก **ไม่แปลงให้** แต่ส่งมาเป็น string เช่น `"11.12"` เพื่อไม่ให้ค่าเพี้ยนโดยที่เราไม่รู้ตัว

**ทำไมเงินไม่ควรเป็น float:** ลองใน node
- `0.1 + 0.2` ได้ `0.30000000000000004`
- `9007199254740993` ได้ `9007199254740992`

ความเพี้ยนเล็กๆ จะสะสมเมื่อบวกลบหลายรายการ เงินขาดเกินแม้แต่สตางค์เดียวก็ไม่ได้

**วิธีที่เลือก:** ใช้ `transformer` ใน `@Column` ของ `amount` แปลง string เป็น number ตอนอ่านจาก DB

เหตุผล:
- แอปนี้ต้องรวมยอดรายรับรายจ่าย ถ้าเป็น string จะเจอ `"50.00" + "50.00"` = `"50.0050.00"`
- เป็นแอปส่วนตัว ยอดไม่ใหญ่ เลขแค่ 2 ตำแหน่ง ความเพี้ยนของ float ยังรับได้

รับมือความเสี่ยง:
- ยอดรวมให้ Postgres `SUM()` เองเมื่อทำได้ แทนการบวกใน JS
- ตอนแสดงผลปัดเป็น 2 ตำแหน่งเสมอ (`toFixed(2)`)
- ถ้าวันหลังต้องแม่นยำจริงจัง เปลี่ยนไปเก็บเป็นสตางค์ (integer) แทน

## ทดสอบ API ด้วย curl

รัน `npm run start:dev` ใน `api/` ก่อน แล้ว copy ทีละบล็อกไปรันตามลำดับ
(ทุกคำสั่งพิมพ์ status code ไว้บรรทัดสุดท้าย)

### 0. สมัคร + login แล้วเก็บ token ไว้ใช้ต่อ

ทุก endpoint ของ `/transactions` ต้องส่ง token ไปด้วย เลยต้อง login ก่อน
(รันทุกบล็อกใน terminal เดียวกัน เพราะ `$TOKEN` กับ `$ID` อยู่แค่ใน terminal นั้น)

```bash
# สมัคร user ทดสอบ: ครั้งแรกได้ 201 ครั้งต่อไปได้ 409 (มี email นี้แล้ว) ไม่เป็นไร
curl -s -w '\n%{http_code}\n' -X POST localhost:3000/auth/register -H 'Content-Type: application/json' -d '{"email":"demo@test.com","password":"Demo@1234","name":"Demo"}'

# login แล้วดึง access_token ออกมาใส่ตัวแปร TOKEN (คาดหวัง 200)
LOGIN=$(curl -s -X POST localhost:3000/auth/login -H 'Content-Type: application/json' -d '{"email":"demo@test.com","password":"Demo@1234"}')
echo "$LOGIN"
TOKEN=$(echo "$LOGIN" | sed -E 's/.*"access_token":"([^"]+)".*/\1/')
echo "TOKEN=$TOKEN"

# คาดหวัง 401 ไม่ส่ง token
curl -s -w '\n%{http_code}\n' localhost:3000/transactions
```

> header ที่มี `$TOKEN` ต้องใช้ `"..."` เพราะ shell แทนค่าตัวแปรใน double quote เท่านั้น ถ้าใช้ `'...'` จะส่งคำว่า `$TOKEN` ไปตรงๆ แล้วได้ 401

### 1. สร้างรายการ แล้วเก็บ id ไว้ใช้ต่อ

```bash
# คาดหวัง 201 ได้ object พร้อม id
RES=$(curl -s -H "Authorization: Bearer $TOKEN" -X POST localhost:3000/transactions -H 'Content-Type: application/json' -d '{"type":"expense","amount":120.50,"note":"ข้าวเที่ยง","occurredOn":"2026-12-09"}')
echo "$RES"
ID=$(echo "$RES" | sed -E 's/.*"id":([0-9]+).*/\1/')
echo "ID=$ID"
```

### 2. อ่านข้อมูล

```bash
# คาดหวัง 200 รายการเรียง occurred_on ล่าสุดก่อน
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' localhost:3000/transactions

# คาดหวัง 200 (ใช้ ID จากข้อ 1 รันใน terminal เดียวกัน)
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' localhost:3000/transactions/$ID

# คาดหวัง 404 id ที่ไม่มี
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' localhost:3000/transactions/999999

# คาดหวัง 400 id ไม่ใช่ตัวเลข
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' localhost:3000/transactions/abc
```

### 3. POST ข้อมูลผิด (คาดหวัง 400 ทุกอัน)

```bash
# amount = 0
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' -X POST localhost:3000/transactions -H 'Content-Type: application/json' -d '{"type":"expense","amount":0,"occurredOn":"2026-12-09"}'
# amount ติดลบ
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' -X POST localhost:3000/transactions -H 'Content-Type: application/json' -d '{"type":"expense","amount":-5,"occurredOn":"2026-12-09"}'
# amount ไม่ใช่ตัวเลข
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' -X POST localhost:3000/transactions -H 'Content-Type: application/json' -d '{"type":"expense","amount":"abc","occurredOn":"2026-12-09"}'
# amount ทศนิยมเกิน 2 ตำแหน่ง
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' -X POST localhost:3000/transactions -H 'Content-Type: application/json' -d '{"type":"expense","amount":10.555,"occurredOn":"2026-12-09"}'
# type ไม่ใช่ income/expense
curl -s -H "Authorization: Bearer $TOKEN" -w '\n%{http_code}\n' -X POST localhost:3000/transactions -H 'Content-Type: application/json' -d '{"type":"food","amount":100,"occurredOn":"2026-12-09"}'
```
