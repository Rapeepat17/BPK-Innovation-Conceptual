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


หมายเหตุสำหรับเครื่องเพื่อน: เมื่อเพื่อน git pull แล้ว ให้รัน npx prisma migrate deploy && npx prisma generate && npm run seed ในโฟลเดอร์ server/ เพื่ออัปเดตคอลัมน์ username ครับ