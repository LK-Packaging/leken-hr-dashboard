# LEKEN PACKAGING — HR Candidate Dashboard

โปรเจกต์ React + Vite สำหรับสรุปผู้สมัคร Junior Graphic Designer จำนวน 8 คน จากอีเมล Gmail ที่เชื่อมต่อไว้

## Run locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

ไฟล์สำหรับ Cloudflare Pages อยู่ใน `dist` และใช้ Build command `npm run build`.

## สำคัญ: ความปลอดภัยก่อน Deploy

**ห้าม Deploy เว็บไซต์นี้แบบสาธารณะก่อนตั้ง Cloudflare Access ให้ครอบคลุมโดเมน Pages ทั้งหมด** เพราะ `public/data/candidates.json` มีข้อมูลติดต่อผู้สมัครและไฟล์ static สามารถถูกดาวน์โหลดได้เมื่อ URL เข้าถึงได้

แนวทางแนะนำ:
1. เก็บ GitHub repository เป็น Private.
2. สร้าง Cloudflare Pages project และเชื่อม Private repository.
3. ตั้ง Cloudflare Zero Trust / Access application ครอบคลุม `https://<project>.pages.dev/*` และอนุญาตเฉพาะอีเมลผู้บริหารและ HR ที่ระบุ.
4. ทดสอบเปิด URL ใน Incognito โดยไม่ล็อกอิน ต้องถูกปฏิเสธก่อนแชร์.
5. ข้อมูลสถานะ/บันทึก HR ในเวอร์ชันนี้เก็บใน localStorage ของเครื่องที่ใช้เท่านั้น ยังไม่ซิงก์ข้ามผู้ใช้; หากต้องการบันทึกส่วนกลางให้เพิ่มฐานข้อมูลและ API ที่มีการตรวจสิทธิ์ เช่น Cloudflare D1 + Workers.

## Data notes

- ข้อมูลมาจากอีเมลสมัครงานใน Gmail ช่วง 14–16 ธ.ค. 2026 และไฟล์ Resume ที่อ่านได้บางส่วน.
- รายละเอียดที่ไม่มีในอีเมลถูกระบุว่าไม่ระบุ/ควรตรวจเอกสาร ไม่ได้คาดเดาเติม.
- ไฟล์แนบ PDF ที่อยู่ใน Gmail ไม่ได้ถูกคัดลอกเข้าโปรเจกต์นี้; รายการดังกล่าวแสดงว่าเป็นไฟล์แนบ Gmail.
- ตรวจชื่อ, เบอร์, ลิงก์ และข้อมูลผู้สมัครกับอีเมลต้นฉบับก่อนใช้งานจริง.
