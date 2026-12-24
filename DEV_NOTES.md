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


จาก git status ตอนนี้ไฟล์ server/.env ถูก ignore ไว้อยู่แล้ว (รหัสผ่านจะไม่หลุดขึ้น Git) ส่วนไฟล์ที่ขึ้น Git จะมี package.json, package-lock.json, .env.example, mailService.ts และ testMail.ts

พอเพื่อน git pull ลงเครื่องตัวเองแล้ว ต้องทำ 2–3 ขั้นตอน นี้ครับ:

ติดตั้ง Library ใหม่ (nodemailer):

bash
cd server
npm install

เพิ่มตัวแปรอีเมลใน server/.env ของเครื่องเพื่อน: เพราะ .env ไม่ได้ขึ้น Git เพื่อนต้องก๊อปปี้ส่วนนี้จาก server/.env.example ไปเติมใน server/.env ของตัวเอง (จะใช้อีเมลกลางของทีมหรือ Gmail ของเพื่อนก็ได้ — ส่งรหัสให้กันทางแชทส่วนตัว ห้ามเอาขึ้น Git):

env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="อีเมล@gmail.com"
SMTP_PASS="รหัส_App_Password_16_หลัก"
SMTP_FROM="BPK Innovation <อีเมล@gmail.com>"
TEST_MAIL_TO="อีเมล_Outlook_ปลายทาง"

ทดสอบรัน (ในโฟลเดอร์ server/):

bash
npx tsx src/scripts/testMail.ts