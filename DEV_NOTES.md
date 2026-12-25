# BPK Innovation Conceptual — คู่มือเปิดใช้งาน

## 1. เปิดโปรเจกต์ (ทำตามลำดับ 1 -> 2 -> 3)

### 1) Database (PostgreSQL 19)
- เปิด **Docker Desktop** แล้วกดปุ่ม **Start (▶)** ที่ `bpk-postgres`
- *(หรือรันที่โฟลเดอร์หลัก: `docker compose up -d`)*

### 2) Server / Backend (`http://localhost:5001`)
เปิด **Terminal Server** แล้วรัน:
```bash
cd /Users/rapeepat/ปี4/เทอม2/สหกิจ/BPK-Innovation-Conceptual/server
npm run dev
```

### 3) Client / Frontend (`http://localhost:5173`)
เปิด **Terminal Client** แล้วรัน:
```bash
cd /Users/rapeepat/ปี4/เทอม2/สหกิจ/BPK-Innovation-Conceptual/client
npm run dev
```

---

## 2. เชื่อมต่อ TablePlus
- **Host:** `127.0.0.1` | **Port:** `5433`
- **User:** `bpk_admin` | **Password:** `bpk_dev_password`
- **Database:** `bpk_innovation`

---

## 3. บัญชีทดสอบ (รหัสผ่าน: `1234`)
- `user@bpk.local` (`INNOVATOR` — User)
- `admin@bpk.local` (`ADMIN` — Admin)
- `workingteam@bpk.local` (`TEAM_MEMBER` — Working Team)

---

## 4. คำสั่งที่ใช้บ่อย (โฟลเดอร์ `server/`)
```bash
curl -s http://localhost:5001/api/health   # เช็ก Backend + DB
npx prisma studio                          # เปิดดู/แก้ไขข้อมูลใน DB (http://localhost:51212)
npx prisma migrate dev --name <ชื่อ>       # อัปเดตตารางเมื่อแก้ schema.prisma
npx prisma generate                        # อัปเดต Prisma Client
npm run seed                               # เพิ่มข้อมูลตั้งต้น
```

---

## 5. เลิกงาน
- กด `Ctrl + C` เพื่อหยุด Client และ Server
- กด **Stop** ที่ `bpk-postgres` ใน Docker Desktop *(ห้ามลบ Volume หรือรัน `docker compose down -v`)*


git fetch origin main
git merge origin/main

npx prisma db push
npx prisma generate
npm run seed



---

## 6. อัปเดตโค้ดระบบแจ้งเตือนอีเมล Outlook (สำหรับทีมหลัง `git pull`)

เปิด Docker (`bpk-postgres`) ก่อน แล้วทำตามลำดับ:

1. **ติดตั้ง package และอัปเดต Prisma DB** (โฟลเดอร์ `server/`):
```bash
cd server
npm install
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
```
*(ไม่ต้องรัน `npm run seed` ใหม่ ถ้ามีข้อมูลเดิมใน DB อยู่แล้ว)*

2. **เพิ่มค่าตั้งค่าใน `server/.env`**:
```env
APP_BASE_URL="http://localhost:5173"
MAIL_PROVIDER="disabled"
```
*(ถ้าต้องการทดสอบส่งอีเมลให้เปลี่ยนเป็น `MAIL_PROVIDER="smtp"` แล้วใส่ค่า `SMTP_*` ตามตัวอย่างใน `server/.env.example` หรือหากใช้ Outlook องค์กรให้เปลี่ยนเป็น `MAIL_PROVIDER="graph"` พร้อมค่า `AZURE_*`)*

3. **รัน `npm run dev` ทั้งฝั่ง `server` และ `client` ตามปกติ**
