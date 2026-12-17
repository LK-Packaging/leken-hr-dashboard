import React,{useMemo,useState}from'react';
import{createRoot}from'react-dom/client';
import{LayoutDashboard,Users,ShieldCheck,Settings,Search,Bell,ChevronDown,GraduationCap,FileText,Download,MoreHorizontal,CheckCircle2,ChartNoAxesCombined,Eye,UserRoundCog,Menu,X,ArrowUpRight,Palette,Video,Star,Sparkles,BriefcaseBusiness,Target,MapPin,Route,Clock,Printer,Layers,SlidersHorizontal,CalendarDays,ClipboardList,Map,MonitorPlay}from'lucide-react';
import'./style.css';

// ข้อมูลจริงจากอีเมลสมัครงาน: 8 ผู้สมัครที่ไม่ซ้ำกัน จาก 9 อีเมล (รวมอีเมลซ้ำของ C008)
// ใช้ภายในเท่านั้น ห้าม Deploy สู่เว็บไซต์สาธารณะจนกว่าจะมี Authentication และ Server-side Authorization
// จัดอันดับจากความตรงกับงานและหลักฐานผลงาน ไม่ใช้สถาบัน/เกรด/อายุ/เพศ/พื้นที่พักอาศัยเป็นคะแนน
const applicants=[
 {
  "id": "C005",
  "name": "กมล ประสมศรี (อาร์ม)",
  "englishName": "Kamon Prasomsri",
  "initials": "กป",
  "role": "Junior Graphic Designer",
  "rank": 1,
  "rankLabel": "ตรงกับงานพิมพ์และผลิต",
  "priority": "สูง",
  "hrTag": "แนะนำเรียกสัมภาษณ์ก่อน",
  "hrTone": "top",
  "hrReason": "ประสบการณ์ครอบคลุมสื่อสิ่งพิมพ์ โปรโมชั่น Motion Graphic งานประกอบ/ติดตั้ง และ POS",
  "color": "#F8E7D8",
  "group": "Print & Promotion",
  "status": "รอตรวจสอบ",
  "date": "15 ธ.ค. 2026",
  "standout": "สิ่งพิมพ์ · โปรโมชั่น · Motion Graphic · POS · งานติดตั้ง",
  "experienceSummary": "มีงาน 3 แห่ง ช่วงปี 2565–2569 (เอกสารระบุเป็นปี)",
  "experienceMonths": null,
  "summary": "ประสบการณ์กราฟิกในธุรกิจอาหารและคลินิก รวมถึงงานผลิตสื่อสิ่งพิมพ์ งานประกอบ/ติดตั้ง และระบบ POS หลังบ้าน",
  "why": [
   "ออกแบบไวนิลและสติกเกอร์ พร้อมเกี่ยวข้องกับการผลิตโครงไม้ งานประกอบ และควบคุมติดตั้งหน้างาน",
   "ออกแบบโปรโมชั่นรายเดือน ทำ Motion Graphic โฆษณาลงเพจ และรีทัชภาพ",
   "ออกแบบเล่มอาหาร โปรโมชั่น และดูแลระบบ POS หลังบ้าน",
   "มีประสบการณ์บริการและให้คำปรึกษาลูกค้าหน้าร้าน/ออนไลน์"
  ],
  "fit": "จากข้อมูลที่มี เป็นผู้สมัครที่เชื่อมงานกราฟิกกับสื่อสิ่งพิมพ์และขั้นตอนผลิต/ติดตั้งได้ชัดที่สุด เหมาะให้ทดสอบ Artwork บรรจุภัณฑ์และการเตรียมไฟล์โรงพิมพ์",
  "verify": "ทดสอบการใช้ Illustrator/Photoshop/After Effects, การตั้งขนาดและระยะตัดตก, การทำ Dieline และความถูกต้องของ PDF ส่งโรงพิมพ์",
  "workHistory": [
   {
    "company": "JA Asia",
    "period": "ปี 2569",
    "type": "Graphic Designer",
    "duration": null,
    "tasks": [
     "ออกแบบเล่มอาหาร",
     "ออกแบบโปรโมชั่น",
     "ทำระบบ POS หลังบ้าน"
    ]
   },
   {
    "company": "Sunday Clinic",
    "period": "ปี 2567–2568",
    "type": "Graphic Designer",
    "duration": null,
    "tasks": [
     "ออกแบบโปรโมชั่นรายเดือน",
     "ทำ Motion Graphic",
     "ทำแอดโฆษณาลงเพจ",
     "รีทัชภาพ"
    ]
   },
   {
    "company": "บริษัท 11 กันยา จำกัด",
    "period": "ปี 2565–2566",
    "type": "Graphic Designer",
    "duration": null,
    "tasks": [
     "ออกแบบไวนิลและสติกเกอร์",
     "ผลิตโครงไม้และงานประกอบ",
     "บริการ/ให้คำปรึกษาลูกค้าหน้าร้านและออนไลน์",
     "ควบคุมงานติดตั้งนอกสถานที่และทำงานร่วมกับทีมประกอบ"
    ]
   }
  ],
  "projectHistory": [
   {"name":"โปรเจกต์จบ ปวส. – กลุ่มหอย","period":"ระบุใน Portfolio","type":"โปรเจกต์กลุ่ม","detail":"ร่วมทำคลิป โปสเตอร์ และงาน Infographic Motion ภายใต้เวลาที่กำหนด; Portfolio ระบุว่าโปรเจกต์ติด 5 โปรเจกต์ยอดเยี่ยม"},
   {"name":"HACKULTURE – นวัตกรรมวัฒนธรรม","period":"ระบุใน Portfolio","type":"การแข่งขัน","detail":"Portfolio ระบุว่าได้รับรางวัลชมเชย อันดับ 4 ระดับประเทศ"}
  ],
  "skills": [
   "Photoshop",
   "Illustrator",
   "Canva",
   "After Effects",
   "Graphic Design",
   "Print Design",
   "Promotion",
   "Motion Graphic",
   "Retouch",
   "POS",
   "Customer Service",
   "Production Coordination"
  ],
  "location": {
   "label": "เสนานิคม · เขตจตุจักร · กรุงเทพมหานคร",
   "area": "Sena Nikhom, Chatuchak, Bangkok, Thailand"
  },
  "salary": 15000,
  "availability": null,
  "education": "ปวส. สาขากราฟิกดีไซน์ · SBAC สะพานใหม่",
  "educationNote": "ใช้เป็นข้อมูลประกอบเท่านั้น ไม่ใช้จัดอันดับ",
  "evidence": "Resume ระบุ 3 สถานที่ทำงานและหน้าที่รายแห่ง; ช่วงเวลาระบุเป็นปี",
  "contact": {
   "phone": "095-947-6227",
   "email": "phiuan.tv555@gmail.com"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Designer (15 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884616488282875948"
   }
  ],
  "attachments": [
   "Resume_กมล ประสมศรี.pdf",
   "Portfolio_กมล ประสมศรี.pdf"
  ],
  "resources": [
   {
    "label": "YouTube – ผลงานโปรเจกต์กลุ่มหอย (Portfolio หน้า 5)",
    "url": "https://www.youtube.com/watch?v=ZanwSJN-zHo"
   }
  ]
 },
 {
  "id": "C006",
  "name": "สิทธิชัย ปิดสายะ",
  "englishName": "Sittichai Pidsaya",
  "initials": "สป",
  "role": "Junior Graphic Designer",
  "rank": 2,
  "rankLabel": "Artwork · Screen Print · Multimedia",
  "priority": "สูง",
  "hrTag": "แนะนำเรียกสัมภาษณ์ก่อน",
  "hrTone": "top2",
  "hrReason": "มีช่วงเวลาประสบการณ์ค่อนข้างชัด ทำทั้ง Artwork สื่อพิมพ์ วางแบบสกรีน ภาพนิ่ง และวิดีโอ",
  "color": "#E7EAFB",
  "group": "Graphic & Video",
  "status": "รอตรวจสอบ",
  "date": "15 ธ.ค. 2026",
  "standout": "Artwork · Banner · วางแบบสกรีน · Photo/Video · Ads",
  "experienceSummary": "ตาม Resume: 2 ปี 2 เดือน รวมฝึกสหกิจ 4 เดือน",
  "experienceMonths": 26,
  "summary": "ทำสื่อประชาสัมพันธ์และสื่อสิ่งพิมพ์ในหน่วยงานภาครัฐ/สถาบันการศึกษา และงาน Artwork/Promotion ในร้านค้า รวมถึงถ่ายภาพและตัดต่อวิดีโอ",
  "why": [
   "ทำงานจ้างเหมาบริการกับสำนักงานเศรษฐกิจการเกษตร 1 ปี 7 เดือน ออกแบบสื่อประชาสัมพันธ์และสื่อสิ่งพิมพ์",
   "งานล่าสุดที่ Miroink Fortune ทำ Artwork, Banner, Promotion และวางแบบงานสกรีน",
   "มีประสบการณ์ถ่ายภาพนิ่ง ตัดต่อวิดีโอ และออกแบบสื่อสำหรับข่าวสาร/งานประชุม",
   "Portfolio แสดงตัวอย่าง Banner, Brochure, Publication, Photography และ Video"
  ],
  "fit": "เหมาะกับงานกราฟิกหลายรูปแบบของ LEKEN โดยเฉพาะ Artwork, สื่อพิมพ์, งานสกรีน และคอนเทนต์ประกอบการขาย",
  "verify": "ทดสอบการทำ Dieline/Artwork บรรจุภัณฑ์, การเตรียมไฟล์ CMYK/PDF, การจัดวางข้อมูลฉลาก และยืนยันความรับผิดชอบในแต่ละชิ้นงาน",
  "workHistory": [
   {
    "company": "International Connect Trade Co., Ltd. · Miroink Fortune",
    "period": "ก.ค.–ก.ย. 2569",
    "duration": "3 เดือน",
    "type": "Graphic Design",
    "tasks": [
     "ออกแบบ Artwork, Banner และ Promotion สำหรับสินค้า/ผลิตภัณฑ์",
     "วางแบบงานสกรีน",
     "คิดคอนเทนต์และทำโฆษณาเพื่อเพิ่มยอดขาย",
     "ประสานงานกับลูกค้า"
    ]
   },
   {
    "company": "สำนักงานเศรษฐกิจการเกษตร",
    "period": "ธ.ค. 2567–มิ.ย. 2569",
    "duration": "1 ปี 7 เดือน",
    "type": "จ้างเหมาบริการ",
    "tasks": [
     "ออกแบบสื่อนิทรรศการและสื่อสิ่งพิมพ์",
     "ออกแบบกราฟิก/สื่อประชาสัมพันธ์สำหรับเผยแพร่บนโซเชียลมีเดีย",
     "ถ่ายภาพนิ่งและตัดต่อวิดีโอสำหรับข่าวสารและงานประชุม"
    ]
   },
   {
    "company": "สำนักหอสมุด มหาวิทยาลัยขอนแก่น",
    "period": "ธ.ค. 2566–มี.ค. 2567",
    "duration": "4 เดือน",
    "type": "ฝึกสหกิจ · ผู้ช่วยนักเอกสารสนเทศ",
    "tasks": [
     "ออกแบบ Artwork และ Banner ประชาสัมพันธ์",
     "ตัดต่อวิดีโอ Learning Program",
     "ทำ Intro Logo และสื่อสำหรับองค์กร"
    ]
   }
  ],
  "projectHistory": [
   {
    "name": "สำนักหอสมุด มหาวิทยาลัยมหาสารคาม",
    "period": "ปี 2566 (ตาม Portfolio)",
    "type": "ประสบการณ์ที่ระบุใน Portfolio",
    "detail": "Portfolio ระบุ Graphic Design / Editor และงาน Graphic Designer, Video Editor; เอกสารไม่ได้ระบุเดือนเริ่ม–สิ้นสุด"
   }
  ],
  "projectHistory": [
   {"name":"Portfolio – Online Advertisements / Laser Bank Clinic","period":"ตาม Portfolio","type":"ตัวอย่างผลงาน","detail":"มีตัวอย่าง Online Advertisements สำหรับคลินิก"},
   {"name":"Portfolio – Miroink Fortune","period":"ตาม Portfolio","type":"ตัวอย่างผลงาน","detail":"มีตัวอย่าง Banner Promotion และ Brochure"},
   {"name":"Portfolio – Office of Agricultural Economics","period":"ตาม Portfolio","type":"ตัวอย่างผลงาน","detail":"มี Banner, Key Message, Rich Message, Interview Banner และ Publication Design รวมถึงภาพถ่ายและวิดีโอ"},
   {"name":"Portfolio – Khon Kaen University Library","period":"ตาม Portfolio","type":"ตัวอย่างผลงาน","detail":"มี Banner ประชาสัมพันธ์และ Logo Intro"}
  ],
  "skills": [
   "Adobe Illustrator",
   "Adobe Photoshop",
   "Adobe Premiere Pro",
   "Adobe After Effects",
   "Canva",
   "CapCut",
   "Artwork",
   "Screen Print Layout",
   "Photography",
   "Video Editing",
   "Publication Design"
  ],
  "location": {
   "label": "จันทรเกษม · เขตจตุจักร · กรุงเทพมหานคร",
   "area": "Chan Kasem, Chatuchak, Bangkok, Thailand"
  },
  "salary": 18000,
  "availability": null,
  "education": "ปริญญาตรี สารสนเทศศาสตร์ · มหาวิทยาลัยมหาสารคาม (2020–2023)",
  "educationNote": "ใช้เป็นข้อมูลประกอบเท่านั้น ไม่ใช้จัดอันดับ",
  "evidence": "Resume ระบุ 3 ช่วงงานพร้อมเดือน/ปี และ Portfolio เพิ่มงานห้องสมุด มมส. ปี 2566",
  "contact": {
   "phone": "099-694-7387",
   "email": "stcpidsaya@gmail.com",
   "line": "0906514692"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Designer (15 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884609444655774164"
   }
  ],
  "attachments": [
   "resume-Sittichai-Graphic.pdf",
   "Portfolio-Sittichai (1)-บีบอัด_compressed.pdf"
  ],
  "resources": [
   {
    "label": "Portfolio Canva",
    "url": "https://canva.link/6qwemc5e5aw0o76"
   },
   {
    "label": "Google Drive – ผลงานเพิ่มเติม",
    "url": "https://drive.google.com/drive/u/0/folders/1BQ4myY5rvvD5QKDuiSESVDFmgHn-bzBT"
   }
  ]
 },
 {
  "id": "C007",
  "name": "อาทิตยา กาญจน์ชุลีกุล (แอล)",
  "englishName": "Artitaya Kanchuleekun",
  "initials": "อก",
  "role": "Junior Graphic Designer",
  "rank": 3,
  "rankLabel": "3D Modeling · Texturing · Animation",
  "priority": "กลาง–สูง",
  "hrTag": "พิจารณาสาย 3D / Motion",
  "hrTone": "special",
  "hrReason": "มีประสบการณ์ 3D Modeling, Texturing และ Game Animation แยกช่วงฝึกงานกับสัญญาจ้างได้",
  "color": "#E0F1EE",
  "group": "3D & Animation",
  "status": "รอตรวจสอบ",
  "date": "14 ธ.ค. 2026",
  "standout": "3D Modeling · Texturing · Character · Game Animation · Mocap",
  "experienceSummary": "14 เดือนตาม Resume (ฝึกงาน 11 เดือน + สัญญาจ้าง 3 เดือน)",
  "experienceMonths": 14,
  "summary": "มีประสบการณ์ 3D Modeling และ Texturing ทั้ง Character/Props รวมถึง Animation และ Motion Capture Cleanup ในแผนก Game",
  "why": [
   "ฝึกงาน Geckostudio 3 เดือน ทำ Character Modeling, Retopology, Prop Modeling และ Texturing",
   "ฝึกงาน Original Force Thailand 8 เดือน และต่อด้วยสัญญาจ้าง 3 เดือน",
   "งานสัญญาจ้างระบุ Hand-Keyed Animation และ Motion Capture Cleanup ในแผนก Game",
   "ใช้ Maya, 3ds Max, ZBrush, Substance 3D Painter, Nomad Sculpt และโปรแกรมอื่นด้านภาพ"
  ],
  "fit": "เป็นจุดแข็งเฉพาะทางสำหรับภาพสินค้า 3D, Mockup, ภาพคอนเซปต์ และ Motion; ไม่ควรสรุปว่าแทน Graphic Designer สายงานพิมพ์ได้จนกว่าจะทดสอบ 2D",
  "verify": "ทดสอบงาน 2D Layout, Typography, Artwork บรรจุภัณฑ์ และการเตรียมไฟล์ส่งโรงพิมพ์",
  "workHistory": [
   {
    "company": "Original Force Thailand",
    "period": "ส.ค.–ต.ค. 2569",
    "duration": "3 เดือน",
    "type": "สัญญาจ้าง · 3D Animation · แผนก Game",
    "tasks": [
     "ทำ Hand-Keyed Animation",
     "ทำ Motion Capture Cleanup"
    ]
   },
   {
    "company": "Original Force Thailand",
    "period": "ธ.ค. 2568–ก.ค. 2569",
    "duration": "8 เดือน",
    "type": "ฝึกงาน",
    "tasks": []
   },
   {
    "company": "Geckostudio",
    "period": "พ.ค.–ก.ค. 2568",
    "duration": "3 เดือน",
    "type": "ฝึกงาน · 3D Modelling / Texturing",
    "tasks": [
     "Character Modeling และ Character Retopology",
     "Prop Modeling",
     "Prop Texturing"
    ]
   }
  ],
  "skills": [
   "Autodesk Maya",
   "3ds Max",
   "ZBrush",
   "Substance 3D Painter",
   "Nomad Sculpt",
   "Procreate",
   "Adobe Illustrator",
   "CapCut",
   "Claude",
   "Google Flow",
   "3D Animation",
   "Motion Capture Cleanup",
   "Storyboard",
   "Character Design",
   "Video Editing"
  ],
  "location": {
   "label": "เคหะบางบัว · แขวงตลาดบางเขน · เขตหลักสี่ · กรุงเทพมหานคร",
   "area": "Kheha Bang Bua, Talat Bang Khen, Lak Si, Bangkok, Thailand"
  },
  "salary": null,
  "availability": null,
  "education": "ดิจิทัลมีเดีย · Animation & Visual Effects (3D) · Sripatum University (2022–2026)",
  "educationNote": "ใช้เป็นข้อมูลประกอบเท่านั้น ไม่ใช้จัดอันดับ",
  "evidence": "Resume ระบุ 3 ช่วงงานพร้อมเดือน/ปีและรายละเอียดหน้าที่",
  "contact": {
   "phone": "085-573-0173",
   "email": "llee.17498@gmail.com",
   "line": "llee_png"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Designer (14 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884558346019327621"
   }
  ],
  "attachments": [
   "Resume_Artitaya.pdf"
  ],
  "resources": [
   {
    "label": "Portfolio ด้านกราฟิก (Canva)",
    "url": "https://canva.link/60npongpcspk1he"
   },
   {
    "label": "Portfolio คอนเทนต์ / AI (YouTube Playlist)",
    "url": "https://youtube.com/playlist?list=PLAW8NNSu8PaQ&si=1qEN-yQHC8mIQOCO"
   }
  ]
 },
 {
  "id": "C002",
  "name": "ปรินทร์ (Parin Mustafa)",
  "englishName": "Parin Mustafa",
  "initials": "ปม",
  "role": "Junior Graphic Designer",
  "rank": 4,
  "rankLabel": "Creative Content · Video · Print",
  "priority": "กลาง",
  "hrTag": "ตรวจ Showreel และ Resume",
  "hrTone": "review",
  "hrReason": "มี Creative Project/Production และประสบการณ์ฝึกงานสื่อสิ่งพิมพ์ตามอีเมล",
  "color": "#E2F2E9",
  "group": "Content & Video",
  "status": "รอตรวจสอบ",
  "date": "16 ธ.ค. 2026",
  "standout": "Creative Content · Video Editing · Graphic · Production",
  "experienceSummary": null,
  "experienceMonths": null,
  "summary": "ระบุทักษะคิดสร้างสรรค์คอนเทนต์ ตัดต่อวิดีโอ ออกแบบกราฟิก มีประสบการณ์ทำ Creative Project/Production และฝึกงานเกี่ยวกับสื่อสิ่งพิมพ์",
  "why": [
   "มีทักษะผสมระหว่างคอนเทนต์ วิดีโอ กราฟิก และ Production",
   "แจ้งว่ามีประสบการณ์ทำ Creative Project และ Production",
   "เคยฝึกงานเกี่ยวกับสื่อสิ่งพิมพ์",
   "แนบ Resume/Portfolio และ Showreel พร้อมระบุว่าสามารถเริ่มงานได้ทันที"
  ],
  "fit": "น่าสนใจสำหรับการทำสื่อโปรโมตสินค้าและคลิปสั้น หาก Showreel ยืนยันคุณภาพงานและบทบาทที่ทำเอง",
  "verify": "เปิดดู Resume, Portfolio และ Showreel เพื่อยืนยันโปรแกรมที่ใช้ ชื่อสถานที่ฝึกงาน หน้าที่ และช่วงเวลา",
  "workHistory": [],
  "skills": [
   "Creative Content",
   "Video Editing",
   "Graphic Design",
   "Creative Project",
   "Production",
   "Print Media Internship"
  ],
  "location": null,
  "salary": null,
  "availability": "ระบุว่าสามารถเริ่มงานได้ทันที",
  "education": "Creative Content Production and Digital Experience (CDE) · คณะนิเทศศาสตร์ · มหาวิทยาลัยกรุงเทพ",
  "educationNote": "ใช้เป็นข้อมูลประกอบเท่านั้น ไม่ใช้จัดอันดับ",
  "evidence": "รายละเอียดประสบการณ์ในอีเมลยังไม่ระบุบริษัทและช่วงเวลา",
  "contact": {
   "phone": "090-001-1583",
   "email": "faris17185@gmail.com"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Designer (16 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884719141426800795"
   }
  ],
  "attachments": [],
  "resources": [
   {
    "label": "Google Drive – Resume / Portfolio",
    "url": "https://drive.google.com/drive/folders/1nL7p-YuFe6gU9gkTeqNipvC8EYozUrrD?usp=sharing"
   },
   {
    "label": "Google Drive – Showreel",
    "url": "https://drive.google.com/drive/folders/1-4jKeqZzqKhosoc-EHExbtjm5GiKsYCa?usp=sharing"
   }
  ]
 },
 {
  "id": "C003",
  "name": "ปรินทร พึ่งกุศล",
  "englishName": "Parinthon Phuengkuson",
  "initials": "ปพ",
  "role": "Junior Graphic Designer",
  "rank": 5,
  "rankLabel": "Graphic · Digital · AI · Social",
  "priority": "กลาง",
  "hrTag": "ตรวจ Resume / Portfolio ก่อน",
  "hrTone": "review",
  "hrReason": "มีเครื่องมือหลายกลุ่มและลิงก์คอนเทนต์หลายช่องทาง แต่ยังไม่เห็นรายละเอียดงานและช่วงเวลาในอีเมล",
  "color": "#FBE8D7",
  "group": "Graphic & Digital",
  "status": "รอตรวจสอบ",
  "date": "16 ธ.ค. 2026",
  "standout": "Illustrator · Photoshop · Figma · Canva · CapCut · AI",
  "experienceSummary": null,
  "experienceMonths": null,
  "summary": "ระบุเครื่องมือทั้ง Graphic Design, UI และ AI พร้อมลิงก์ Resume/Portfolio, TikTok และ Facebook หลายช่องทาง; ยังไม่ระบุช่วงเวลาการทำงานในเนื้อหาอีเมล",
  "why": [
   "ใช้ Adobe Illustrator, Photoshop, Figma, Canva และ CapCut",
   "ระบุการใช้ ChatGPT และ Gemini เพื่อช่วยสร้างสรรค์งาน",
   "ส่งลิงก์ Resume/Portfolio และวิดีโอทั้งช่องส่วนตัวและช่องบริษัท",
   "แจ้งว่าสามารถร่วมงานได้ทันทีหลังผ่านการสัมภาษณ์"
  ],
  "fit": "น่าสนใจสำหรับงานกราฟิกดิจิทัล คอนเทนต์ Social Media และงานที่ใช้เครื่องมือ AI ช่วย แต่ต้องตรวจให้ชัดว่าเป็นผลงานที่ทำเองและมีบทบาทอย่างไร",
  "verify": "ตรวจ Resume/Portfolio เพื่อยืนยันประสบการณ์ สถานที่ทำงาน ช่วงเวลา หน้าที่ และสัดส่วนผลงานที่ทำด้วยตนเอง",
  "workHistory": [],
  "skills": [
   "Adobe Illustrator",
   "Adobe Photoshop",
   "Figma",
   "Canva",
   "CapCut",
   "ChatGPT",
   "Gemini",
   "Graphic Design",
   "Social Content"
  ],
  "location": null,
  "salary": 21000,
  "salaryNote": "สามารถต่อรองได้",
  "availability": "พร้อมร่วมงานได้ทันทีหลังผ่านการสัมภาษณ์",
  "education": null,
  "educationNote": null,
  "evidence": "ข้อมูลทักษะ เงินเดือน และความพร้อมมาจากอีเมล; Resume ยังไม่ได้สรุปเนื้อหา",
  "contact": {
   "phone": "062-663-0355",
   "email": "parinthon.pks@gmail.com"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Design (16 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884712021223040452"
   }
  ],
  "attachments": [
   "Resume_Parinthon Phuengkuson.pdf",
   "Portfolio_Parinthon Phuengkuson.pdf"
  ],
  "resources": [
   {
    "label": "Google Drive – Resume / Portfolio Folder",
    "url": "https://drive.google.com/drive/folders/1vIdOnQD_cbgLYUL40TaYTJ35bfxFNpGA"
   },
   {
    "label": "Resume PDF",
    "url": "https://drive.google.com/file/d/1Z4IOiREzAQkGLqVq9ZDVVv9IplY1n-tQ/view?usp=drivesdk"
   },
   {
    "label": "Portfolio PDF",
    "url": "https://drive.google.com/file/d/1ojk7JtDfX9_Lg8KMHeZKj9paCfYiJrEu/view?usp=drivesdk"
   },
   {
    "label": "TikTok – ช่องส่วนตัว storykhongfah",
    "url": "https://www.tiktok.com/@storykhongfah"
   },
   {
    "label": "TikTok – thebibimbabofficial",
    "url": "https://www.tiktok.com/@thebibimbabofficial"
   },
   {
    "label": "TikTok – hwaro_th (ช่องบริษัท)",
    "url": "https://www.tiktok.com/@hwaro_th?lang=th-TH"
   },
   {
    "label": "Facebook – thebibimbab",
    "url": "https://web.facebook.com/thebibimbab"
   },
   {
    "label": "Facebook – hwaro",
    "url": "https://web.facebook.com/search/top?q=hwaro"
   }
  ]
 },
 {
  "id": "C001",
  "name": "เนตรธิดา คเชนกูล",
  "englishName": "Netthida Khachenkul",
  "initials": "นค",
  "role": "Junior Graphic Designer",
  "rank": 6,
  "rankLabel": "Illustration · Character Design",
  "priority": "กลาง",
  "hrTag": "พิจารณาสาย Illustration",
  "hrTone": "special",
  "hrReason": "มีผลงานแสดงที่ผ่านการคัดเลือก และรับผิดชอบ Storyboard/Character Design ในโปรเจกต์ Animation 5 นาที",
  "color": "#EEE8FC",
  "group": "Illustration",
  "status": "รอตรวจสอบ",
  "date": "16 ธ.ค. 2026",
  "standout": "Illustration · Character · Painting · Digital Art · Storyboard",
  "experienceSummary": "ไม่มีประวัติงานประจำที่ระบุใน Resume; มีโปรเจกต์อาสาและนิทรรศการ",
  "experienceMonths": null,
  "summary": "มีพื้นฐานวาดภาพหลายเทคนิคและ Digital Art มีผลงานแสดงที่ผ่านการคัดเลือก และเคยทำ Storyboard/Character Design สำหรับแอนิเมชันรณรงค์สิ่งแวดล้อม 5 นาที",
  "why": [
   "ทำภาพวาดได้หลายเทคนิค ทั้งสีน้ำมัน อะคริลิก สีน้ำ ดินสอ และ Digital Art",
   "รับผิดชอบ Storyboard และ Character Design ใน Environmental Advocacy Animation Project ความยาว 5 นาที",
   "มีผลงานเข้าร่วมนิทรรศการ Awakening Being, Art Wall, The Best Art Thesis และ BACC",
   "ระบุความสามารถในการปรับลายเส้นให้เข้ากับแนวทางของบริษัท"
  ],
  "fit": "เหมาะกับงาน Illustration, Character, ภาพประกอบสินค้า และภาพคอนเซปต์เฉพาะแบรนด์; ควรทดสอบการนำงานภาพไปใช้ใน Layout เชิงพาณิชย์",
  "verify": "ทดสอบการแปลงภาพวาดเป็น Artwork สำหรับซอง/กล่อง การจัด Typography/Layout และความเร็วในการทำงานตาม Brief",
  "workHistory": [],
  "projectHistory": [
   {
    "name": "Environmental Advocacy Animation Project",
    "period": "ธ.ค. 2566",
    "type": "โปรเจกต์อาสา",
    "detail": "สร้างแอนิเมชัน 5 นาทีเพื่อรณรงค์การตระหนักรู้ด้านสิ่งแวดล้อม รับผิดชอบ Storyboard และ Character Design"
   },
   {
    "name": "Awakening Being Series Exhibition · Co-art Space, Union Mall",
    "period": "ก.ย. 2569–ม.ค. 2570",
    "type": "นิทรรศการที่ผ่านการคัดเลือก",
    "detail": "Resume ระบุว่าเป็นผลงานศิลปิน 5 รายที่ได้รับคัดเลือกจากผู้สมัครทั่วประเทศ"
   },
   {
    "name": "Art Wall Exhibition · MMAD Gallery, Seacon Square",
    "period": "ก.ค.–ก.ย. 2569",
    "type": "นิทรรศการที่ผ่านการคัดเลือก",
    "detail": "Resume ระบุการคัดเลือกผลงานศิลปินจากผู้สมัครทั่วประเทศ"
   },
   {
    "name": "The Best Art Thesis Exhibition 2025 · Queen’s Gallery",
    "period": "มิ.ย.–ส.ค. 2568",
    "type": "นิทรรศการผลงานวิทยานิพนธ์",
    "detail": "Resume ระบุผลงาน Thesis ที่ได้รับคัดเลือกจากสถาบันศิลปะทั่วประเทศ"
   },
   {
    "name": "Artistic Voices in the Public Sphere · BACC",
    "period": "ก.ค. 2568",
    "type": "นิทรรศการผลงานวิทยานิพนธ์",
    "detail": "Resume ระบุผลงานที่ได้รับคัดเลือกจากแต่ละสาขาของคณะ"
   }
  ],
  "skills": [
   "Illustration",
   "Character Design",
   "Storyboard",
   "Adobe Illustrator",
   "Adobe Photoshop",
   "Adobe Premiere Pro",
   "Procreate",
   "Canva",
   "CapCut",
   "Painting",
   "Digital Art"
  ],
  "location": {
   "label": "กรุงเทพมหานคร (ตาม CV)",
   "area": "Bangkok, Thailand"
  },
  "salary": 14000,
  "availability": null,
  "education": "Bachelor of Fine Arts · Visual Arts / Painting · Srinakharinwirot University (2021–2025) · GPAX 3.66",
  "educationNote": "แสดงไว้เป็นข้อมูลประกอบเท่านั้น ไม่ใช้จัดอันดับ",
  "evidence": "CV ระบุทักษะภาษา/โปรแกรม โปรเจกต์อาสา และนิทรรศการ; ไม่ระบุประสบการณ์งานประจำ",
  "contact": {
   "phone": "095-221-1963",
   "email": "kachenkulforwork@gmail.com",
   "line": "bombaabam3943"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Designer (16 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884759560724228158"
   }
  ],
  "attachments": [
   "Curriculum vitae.pdf",
   "Illustration Netthida Kachenkul portfolio.pdf",
   "Portfolio Netthida Kachenkul.pdf"
  ],
  "resources": []
 },
 {
  "id": "C008",
  "name": "พิพรรธพงษ์ คชคีรี",
  "englishName": "Pipatpong Kotkhakiri",
  "initials": "พค",
  "role": "Junior Graphic Designer",
  "rank": 7,
  "rankLabel": "3D Animation · กำลังต่อยอด Graphic",
  "priority": "ต้องประเมินเพิ่ม",
  "hrTag": "ทดสอบ Graphic 2D ก่อน",
  "hrTone": "review",
  "hrReason": "มีพื้นฐาน 3D Animation และกำลังพัฒนาทักษะ Graphic Design ด้วย Affinity/Canva",
  "color": "#FCECDD",
  "group": "3D & Graphic",
  "status": "รอตรวจสอบ",
  "date": "15 ธ.ค. 2026",
  "standout": "3D Animation · Composition · Affinity · Canva",
  "experienceSummary": "อีเมลระบุว่ามีประสบการณ์ 3D Animation แต่ไม่ระบุช่วงเวลา",
  "experienceMonths": null,
  "summary": "มีประสบการณ์เดิมด้าน 3D Animation พื้นฐานการจัดองค์ประกอบภาพ และกำลังฝึก Graphic Design ด้วย Affinity และ Canva",
  "why": [
   "แจ้งว่ามีประสบการณ์ทำงานในสาย 3D Animation",
   "ระบุพื้นฐานด้านการออกแบบ การจัดองค์ประกอบ และการทำงานตามโจทย์",
   "กำลังพัฒนาทักษะ Graphic Design ด้วย Affinity และ Canva",
   "ระบุว่าพร้อมปรับปรุงผลงานตามคำแนะนำ"
  ],
  "fit": "อาจเหมาะกับงานภาพประกอบหรือคอนเทนต์ที่มีองค์ประกอบ 3D หากทักษะกราฟิก 2D ผ่านการทดสอบ",
  "verify": "เปิดดู Resume ทั้งสองไฟล์และ Demo Reel เพื่อยืนยันบริษัท/ตำแหน่ง/ระยะเวลางาน รวมถึงทดสอบ Layout, Typography และ Artwork 2D",
  "workHistory": [],
  "skills": [
   "3D Animation",
   "Composition",
   "Affinity",
   "Canva",
   "Graphic Design (กำลังพัฒนา)"
  ],
  "location": null,
  "salary": null,
  "availability": null,
  "education": null,
  "educationNote": null,
  "evidence": "ข้อมูลประสบการณ์และเครื่องมือมาจากอีเมล; ยังไม่ได้ยืนยันระยะเวลางานจาก Resume",
  "contact": {
   "phone": "094-998-5939",
   "email": "pipatpong.kot@gmail.com"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน (15 ธ.ค. 2026 เวลา 11:34)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884615362229342806"
   },
   {
    "label": "อีเมลสมัครงานฉบับซ้ำ (15 ธ.ค. 2026 เวลา 11:32)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884615252444022222"
   }
  ],
  "attachments": [],
  "resources": [
   {
    "label": "Resume PDF – ไฟล์ที่ 1",
    "url": "https://bf5baca5-5948-427f-9381-ac42c8909235.filesusr.com/ugd/01f9de_2091526baf0b40bf9353cee754e68be3.pdf"
   },
   {
    "label": "Resume / เอกสาร PDF – ไฟล์ที่ 2",
    "url": "https://bf5baca5-5948-427f-9381-ac42c8909235.filesusr.com/ugd/01f9de_909a5d1627c14179999d345dd85fdf57.pdf"
   },
   {
    "label": "Portfolio / Demo Reel (Wix)",
    "url": "https://zapoonner1608.wixsite.com/my-site-2/%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%E0%B8%82%E0%B8%AD%E0%B8%87-%E0%B8%AA%E0%B8%B3%E0%B9%80%E0%B8%99%E0%B8%B2%E0%B8%82%E0%B8%AD%E0%B8%87-demoreel"
   }
  ]
 },
 {
  "id": "C004",
  "name": "จุฑิฏา ทาทะสุทธิ์",
  "englishName": "Chuthita Thathasut",
  "initials": "จท",
  "role": "Junior Graphic Designer",
  "rank": 8,
  "rankLabel": "รอตรวจ Resume / Portfolio",
  "priority": "ข้อมูลยังไม่พอ",
  "hrTag": "ตรวจผลงานก่อนประเมิน",
  "hrTone": "review",
  "hrReason": "อีเมลยืนยันการสมัครและแนบลิงก์เอกสาร แต่ไม่มีรายละเอียดทักษะ/ประสบการณ์ในเนื้อหาอีเมล",
  "color": "#F9E7EF",
  "group": "Graphic & Media",
  "status": "รอตรวจสอบ",
  "date": "15 ธ.ค. 2026",
  "standout": "สำเร็จปริญญาตรีด้าน Media Technology (2569)",
  "experienceSummary": null,
  "experienceMonths": null,
  "summary": "สมัครตำแหน่ง Graphic Designer และส่ง Resume กับ Portfolio ผ่าน Canva; ควรตรวจเอกสารต้นฉบับเพื่อสรุปทักษะและประสบการณ์",
  "why": [
   "สำเร็จการศึกษาระดับปริญญาตรี สถาปัตยกรรมศาสตร์และการออกแบบ สาขาเทคโนโลยีมีเดีย ปี 2569",
   "ส่ง Portfolio และ Resume มาพร้อมลิงก์สำหรับเปิดดู",
   "ข้อมูลในเนื้อหาอีเมลยังไม่ระบุประวัติทำงาน โปรแกรม หรือหน้าที่ที่ทำ"
  ],
  "fit": "ยังไม่จัดอันดับด้านความสามารถจากอีเมลเพียงอย่างเดียว ควรเปิด Resume และ Portfolio ก่อนประเมิน",
  "verify": "ตรวจเนื้อหา Resume/Portfolio เพื่อดึงทักษะ โปรแกรม ตัวอย่างงาน บทบาทจริง และประสบการณ์ก่อนนัดสัมภาษณ์",
  "workHistory": [],
  "skills": [],
  "location": null,
  "salary": null,
  "availability": null,
  "education": "ปริญญาตรี · สถาปัตยกรรมศาสตร์และการออกแบบ · เทคโนโลยีมีเดีย · สำเร็จปี 2569",
  "educationNote": "ไม่ใช้มหาวิทยาลัยหรือวุฒิเป็นคะแนนจัดอันดับ",
  "evidence": "อีเมลระบุวุฒิและลิงก์เอกสารเท่านั้น",
  "contact": {
   "phone": "092-639-5282",
   "email": "chuthita.tts@gmail.com"
  },
  "emailSources": [
   {
    "label": "อีเมลสมัครงาน Junior Graphic Designer (15 ธ.ค. 2026)",
    "url": "https://mail.google.com/mail/?authuser=leekenpackaging@gmail.com#all/thread-f:1884662714613228059"
   }
  ],
  "attachments": [],
  "resources": [
   {
    "label": "Portfolio (Canva)",
    "url": "https://canva.link/k71vu5zoakpqgdr"
   },
   {
    "label": "Resume (Canva)",
    "url": "https://canva.link/789gdzqmw76xe0y"
   }
  ]
 }
];
const roles=[['Super Admin','ดูและจัดการได้ทุกส่วน'],['Executive','ดู Dashboard และรายงาน'],['HR Manager','จัดการผู้สมัครและทีมงาน'],['Recruiter','จัดการข้อมูลผู้สมัคร'],['Interviewer','ดูข้อมูลเพื่อสัมภาษณ์'],['Viewer','ดูข้อมูลอย่างเดียว']];
const nav=[['ภาพรวม','Dashboard',LayoutDashboard],['ผู้สมัคร','Applicants',Users],['สิทธิ์','Roles & Permissions',ShieldCheck],['ทีมงาน','Team',UserRoundCog],['ตั้งค่า','Settings',Settings]];
const OFFICE_ADDRESS=''; // ใส่เฉพาะที่อยู่สำนักงาน LEKEN ที่ยืนยันจากบริษัทแล้ว
function mapsUrl(origin,mode='driving'){
 if(!OFFICE_ADDRESS || !origin) return null;
 const url=new URL('https://www.google.com/maps/dir/');url.searchParams.set('api','1');url.searchParams.set('origin',origin);url.searchParams.set('destination',OFFICE_ADDRESS);url.searchParams.set('travelmode',mode);return url.toString();
}
function App(){
 const[page,setPage]=useState('Dashboard'),[role,setRole]=useState('Super Admin'),[query,setQuery]=useState(''),[filter,setFilter]=useState('ทั้งหมด'),[selected,setSelected]=useState(null),[mobile,setMobile]=useState(false),[statuses,setStatuses]=useState({}),[notes,setNotes]=useState({});
 const data=useMemo(()=>applicants.map(a=>({...a,status:statuses[a.id]||a.status})).sort((a,b)=>a.rank-b.rank),[statuses]);
 const filtered=useMemo(()=>data.filter(a=>[a.name,a.id,...(a.skills||[]),a.education,a.standout,a.group,a.location?.label,a.contact?.email,a.contact?.phone].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase())&&(filter==='ทั้งหมด'||a.status===filter)),[data,query,filter]);
 const canEdit=['Super Admin','HR Manager','Recruiter'].includes(role);const setStatus=(id,s)=>setStatuses(p=>({...p,[id]:s}));
 const detailedHistory=data.filter(a=>a.workHistory.length>0).length;const knownLocation=data.filter(a=>a.location?.label).length;const projectCount=data.filter(a=>a.projectHistory?.length).length;
 function exportCSV(){const rows=[['อันดับ','รหัส','ชื่อจริง','ชื่ออังกฤษ','อีเมล','โทรศัพท์','LINE ID','เงินเดือนคาดหวัง','จุดเด่น','ประสบการณ์โดยสรุป','ประวัติการทำงาน','พื้นที่พักอาศัย','ทักษะ','ลิงก์ผลงาน','อีเมลต้นฉบับ','เหตุผลที่น่าสนใจ','สถานะ'],...filtered.map(a=>[a.rank,a.id,a.name,a.englishName||'',a.contact?.email||'',a.contact?.phone||'',a.contact?.line||'',a.salary??'',a.standout,a.experienceSummary||'',a.workHistory.map(w=>`${w.company} (${w.period}${w.duration?'; '+w.duration:''}${w.type?'; '+w.type:''}) — ${(w.tasks||[]).join(' / ')}`).join(' | '),a.location?.label||'',(a.skills||[]).join('; '),(a.resources||[]).map(r=>r.label+': '+r.url).join(' | '),(a.emailSources||[]).map(r=>r.url).join(' | '),a.why.join(' / '),a.status])];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));const link=document.createElement('a');link.href=url;link.download='LEKEN_applicants_confidential_internal.csv';link.click();URL.revokeObjectURL(url)}
 const openProfile=a=>setSelected(a);
 return <div className="app">
  <aside className={'sidebar '+(mobile?'show':'')}>
   <div className="brand"><div className="brandmark" title="LEKEN">L</div><div><b>LEKEN</b><small>PEOPLE & CULTURE</small></div><button className="close" onClick={()=>setMobile(false)} aria-label="ปิดเมนู"><X/></button></div>
   <div className="workspace" title="LEKEN PACKAGING"><span className="dot"/> LEKEN PACKAGING <ChevronDown size={14}/></div><div className="navlabel">เมนูระบบ</div>
   <nav>{nav.map(([th,en,Icon])=><button key={en} title={th} aria-label={th} className={'navitem '+(page===en?'active':'')} onClick={()=>{setPage(en);setMobile(false)}}><Icon size={20}/><span>{th}</span>{en==='Applicants'&&<em>{applicants.length}</em>}</button>)}</nav>
   <div className="sidebottom"><div className="helpbox"><div className="helpicon"><ShieldCheck size={18}/></div><b>ข้อมูลผู้สมัครจริง</b><p>เอกสารภายใน LEKEN HR</p></div><div className="profile"><div className="avatar dark" title="LEKEN HR">HR</div><div><b>LEKEN HR</b><small>{role}</small></div><MoreHorizontal size={18}/></div></div>
  </aside>
  <main className="main">
   <header><button className="mobilemenu" onClick={()=>setMobile(true)} aria-label="เปิดเมนู"><Menu/></button><div className="crumb">LEKEN PEOPLE <span>/</span> <b>{nav.find(n=>n[1]===page)?.[0]||page}</b></div><div className="headright"><span className="demo-tag"><span/> ข้อมูลจริง · ใช้ภายในเท่านั้น</span><div className="rolepick"><label>ทดลองมุมมองผู้ใช้งาน</label><select value={role} onChange={e=>setRole(e.target.value)}>{roles.map(r=><option key={r[0]}>{r[0]}</option>)}</select></div><div className="avatar">HR</div></div></header>
   <div className="content">
    <div className="confidential-banner"><ShieldCheck size={17}/><div><b>ข้อมูลผู้สมัครจริง · ใช้ภายใน LEKEN เท่านั้น</b><span>เว็บไซต์ชุดนี้ยังไม่มีระบบ Login ที่ปลอดภัย ห้ามนำขึ้น URL สาธารณะก่อนติดตั้งระบบควบคุมสิทธิ์</span></div></div>
    {page==='Dashboard'&&<>
     <section className="decision-heading"><div><span className="section-kicker">LEKEN · TALENT OVERVIEW</span><h1>ภาพรวมผู้สมัคร</h1><p>ผู้สมัคร 8 คนจาก 9 อีเมล (รวมอีเมลซ้ำไว้ในโปรไฟล์เดียว)</p></div><button className="secondary" onClick={exportCSV}><Download size={16}/> ส่งออกข้อมูล</button></section>
     <div className="metric-grid">
      <Metric color="lavender" icon={<Users size={19}/>} label="ผู้สมัครทั้งหมด" value={`${data.length} คน`} note="รายชื่อจริงจากอีเมลสมัครงาน"/>
      <Metric color="mint" icon={<BriefcaseBusiness size={19}/>} label="มีประวัติงานพร้อมช่วงเวลา" value={`${detailedHistory} คน`} note="แยกงานประจำ/ฝึกงาน/สัญญาจ้าง"/>
      <Metric color="peach" icon={<Sparkles size={19}/>} label="มีโปรเจกต์/ผลงานเด่น" value={`${projectCount} คน`} note="จาก Resume / Portfolio ที่ตรวจได้"/>
      <Metric color="blue" icon={<MapPin size={19}/>} label="มีพื้นที่อาศัยระบุได้" value={`${knownLocation} คน`} note="ใช้ดูการเดินทาง ไม่ใช้จัดอันดับ"/>
     </div>
     <section className="hr-decision">
      <div className="hr-decision-title"><span className="section-kicker">HR RECOMMENDATION · LEKEN PACKAGING</span><h2>ถ้าผมเป็น HR ผมจะเริ่มจากใคร?</h2><p>จากหลักฐานที่อ่านได้ในใบสมัคร ผมจะเรียก 2 คนแรกมาคุยและทดสอบงานก่อน ยังไม่ตัดสินใจจ้างจาก Resume อย่างเดียว</p></div>
      <div className="hr-shortlist">
       <div className="hr-short-card first-choice"><div className="hr-choice-label">FIRST CHOICE · C005</div><div className="hr-choice-name">กมล ประสมศรี (อาร์ม)</div><div className="hr-choice-focus">สิ่งพิมพ์ · โปรโมชั่น · งานผลิตจริง · POS</div><p>เหตุผล: มีตัวอย่างหน้าที่ที่เชื่อมงานออกแบบกับการผลิต เช่น ไวนิล สติกเกอร์ งานประกอบ/ติดตั้ง รวมถึงโปรโมชั่นและระบบ POS</p><div className="hr-test"><b>ทดสอบก่อนตัดสินใจ</b><span>ให้ออกแบบ Artwork กล่องหรือฉลากจาก Brief พร้อมเตรียมไฟล์ส่งผลิต</span></div><button className="hr-open" onClick={()=>openProfile(data.find(a=>a.id==='C005'))}>เปิดโปรไฟล์ผู้สมัคร <ArrowUpRight size={15}/></button></div>
       <div className="hr-short-card second-choice"><div className="hr-choice-label">SECOND CHOICE · C006</div><div className="hr-choice-name">สิทธิชัย ปิดสายะ</div><div className="hr-choice-focus">Artwork · Banner · วางแบบสกรีน · Photo/Video</div><p>เหตุผล: มีประสบการณ์ทำสื่อประชาสัมพันธ์และสื่อสิ่งพิมพ์ พร้อมวางแบบงานสกรีน ถ่ายภาพ ตัดต่อวิดีโอ และประสานงานลูกค้า</p><div className="hr-test"><b>ทดสอบก่อนตัดสินใจ</b><span>ให้จัด Layout บรรจุภัณฑ์และตรวจความพร้อมของไฟล์พิมพ์</span></div><button className="hr-open" onClick={()=>openProfile(data.find(a=>a.id==='C006'))}>เปิดโปรไฟล์ผู้สมัคร <ArrowUpRight size={15}/></button></div>
      </div>
      <div className="hr-caveat"><b>ข้อควรระวัง:</b> ยังต้องเปิดดู Portfolio ฉบับเต็มและให้ทำแบบทดสอบเดียวกันก่อนสรุปผู้ชนะ โดยเฉพาะความถูกต้องของขนาด ไดคัท ระยะตัดตก สี และไฟล์ส่งโรงพิมพ์</div>
     </section>
     <section className="hr-first-look"><div className="panel-title"><div><span className="section-kicker">WHAT HR SHOULD CHECK FIRST</span><h3>ลำดับที่ HR ควรดู ก่อนเลือกคน</h3><p>เน้นหลักฐานการทำงาน มากกว่าประวัติการศึกษา</p></div><ClipboardList size={22}/></div><div className="hr-check-grid">
      <div className="hr-check check-one"><span>01</span><b>Portfolio ที่ตรงกับบรรจุภัณฑ์</b><p>ดูงานกล่อง ซอง ฉลาก หลอด หรือขวดก่อน ดูว่าเป็นผลงานที่ทำเองแค่ไหน และอธิบายโจทย์กับวิธีแก้ได้หรือไม่</p></div>
      <div className="hr-check check-two"><span>02</span><b>ความเข้าใจไฟล์ผลิตจริง</b><p>ตรวจขนาดจริง, dieline, bleed, safe area, CMYK/สีพิเศษ, ภาพความละเอียด และ PDF สำหรับโรงพิมพ์</p></div>
      <div className="hr-check check-three"><span>03</span><b>ทำงานตาม Brief และแก้ไขงาน</b><p>ดูการจัดลำดับข้อมูล การอ่านง่าย ความละเอียด ความเร็ว และการรับ Feedback โดยไม่เสียคุณภาพ</p></div>
      <div className="hr-check check-four"><span>04</span><b>การทำงานร่วมกับทีมผลิต/ลูกค้า</b><p>ถามประสบการณ์ประสานงาน ตรวจปรู๊ฟ แก้ไฟล์ และส่งต่องาน พร้อมคุยเงินเดือน วันเริ่มงาน และการเดินทาง</p></div>
     </div><div className="hr-scorecard"><div className="score-title"><b>แบบประเมินมาตรฐาน 100 คะแนน</b><span>ใช้เกณฑ์เดียวกันกับทุกคน</span></div><div className="score-grid"><div><b>30</b><span>Portfolio ตรงกับงาน</span></div><div><b>25</b><span>ความพร้อมไฟล์ผลิต</span></div><div><b>20</b><span>คุณภาพและการจัดวาง</span></div><div><b>10</b><span>ใช้โปรแกรมได้จริง</span></div><div><b>10</b><span>แก้ไขตาม Feedback</span></div><div><b>5</b><span>สื่อสารและทำงานร่วมทีม</span></div></div><small>คะแนนนี้เป็นเกณฑ์เสนอสำหรับการสัมภาษณ์/ทดสอบ ไม่ใช่คะแนนที่คำนวณจาก Resume และไม่รวมมหาวิทยาลัย ที่พัก หรือเงินเดือน</small></div></section>
     <div className="ranking-note"><div className="ranking-note-icon"><Target size={19}/></div><div><b>เกณฑ์การเรียงลำดับ</b><p>เรียงจากความตรงกับงาน LEKEN และความชัดของหลักฐานที่มี <strong>ไม่นับมหาวิทยาลัย เกรด อายุ เพศ หรือที่พักเป็นคะแนน</strong> ที่พักใช้ดูการเดินทางประกอบการนัดหมายเท่านั้น อันดับนี้เป็นการคัดกรองเบื้องต้น ไม่ใช่ผลสัมภาษณ์หรือการตัดสินจ้างงาน</p></div></div>
     <div className="section-heading ranking-heading"><div><span className="section-kicker">RANKED BY JOB RELEVANCE</span><h2>ผู้สมัครเรียงตามความตรงกับงานและหลักฐาน</h2><p>จุดเด่นที่เป็นสีชัดคือเหตุผลสำคัญที่ควรเปิดดูโปรไฟล์ก่อน</p></div><button className="quiet-link" onClick={()=>setPage('Applicants')}>ดูรายชื่อทั้งหมด <ArrowUpRight size={15}/></button></div>
     <div className="people-grid ranked-grid">{data.slice(0,4).map(a=><ApplicantCard key={a.id} applicant={a} onClick={()=>openProfile(a)}/>)}</div><div className="dashboard-more"><span>แสดง 4 อันดับแรกจากผู้สมัครทั้งหมด {data.length} คน</span><button className="secondary" onClick={()=>setPage('Applicants')}>ดูผู้สมัครทั้งหมด <ArrowUpRight size={15}/></button></div>
     <section className="panel process-panel status-summary"><div className="panel-title"><div><span className="section-kicker">HIRING STATUS</span><h3>สถานะการคัดเลือก</h3><p>ติดตามความคืบหน้าของผู้สมัครทั้งหมด</p></div><Target size={21}/></div><div className="process-stats">{[['รอตรวจสอบ',data.filter(a=>a.status==='รอตรวจสอบ').length,'amber'],['นัดสัมภาษณ์',data.filter(a=>a.status==='นัดสัมภาษณ์').length,'blue'],['ผ่านการคัดเลือก',data.filter(a=>a.status==='ผ่านการคัดเลือก').length,'green'],['ไม่ผ่าน',data.filter(a=>a.status==='ไม่ผ่านการคัดเลือก').length,'red']].map(([s,n,c])=><div className="process-stat" key={s}><span className={'mini-dot '+c}/><span>{s}</span><b>{n}</b></div>)}</div><button className="text-action" onClick={()=>setPage('Applicants')}>ไปหน้ารายชื่อเพื่ออัปเดตสถานะ <ArrowUpRight size={14}/></button></section>
     <p className="data-caveat">หมายเหตุ: ประวัติที่ระบุเพียงปีจะแสดงเฉพาะช่วงปี ไม่แปลงเป็นจำนวนเดือน; แสดงเฉพาะพื้นที่ ทักษะ และช่วงเวลาที่มีหลักฐานในใบสมัคร</p>
    </>}
    {page==='Applicants'&&<><div className="page-intro"><div><span className="section-kicker">TALENT DIRECTORY</span><h1>ผู้สมัครทั้งหมด</h1><p>เรียงตามหลักฐานจุดเด่น โดยไม่นับมหาวิทยาลัยหรือเกรด</p></div><button className="secondary" onClick={exportCSV}><Download size={16}/> ส่งออก CSV</button></div><div className="toolbar"><div className="search"><Search size={17}/><input placeholder="ค้นหาชื่อ อีเมล เบอร์โทร ทักษะ หรือจุดเด่น..." value={query} onChange={e=>setQuery(e.target.value)}/></div><div className="filter"><SlidersHorizontal size={16}/><select value={filter} onChange={e=>setFilter(e.target.value)}><option>ทั้งหมด</option>{['รอตรวจสอบ','นัดสัมภาษณ์','ผ่านการคัดเลือก','ไม่ผ่านการคัดเลือก'].map(s=><option key={s}>{s}</option>)}</select></div><span className="resultcount">พบ {filtered.length} คน</span></div><div className="people-grid all-people ranked-grid">{filtered.map(a=><ApplicantCard key={a.id} applicant={a} onClick={()=>openProfile(a)}/>)}{filtered.length===0&&<div className="empty">ไม่พบผู้สมัครที่ตรงกับการค้นหา</div>}</div><div className="privacyline"><ShieldCheck size={16}/> มีข้อมูลส่วนบุคคลจริงสำหรับ HR เท่านั้น ห้ามแชร์เว็บไซต์นี้แบบสาธารณะ</div></>}
    {page==='Roles & Permissions'&&<><div className="page-intro"><div><span className="section-kicker">ACCESS PREVIEW</span><h1>บทบาทและสิทธิ์การใช้งาน</h1><p>เลือกบทบาทด้านบนเพื่อทดลองมุมมองการใช้งานที่แตกต่างกัน</p></div></div><div className="rolegrid">{roles.map(([r,d],i)=><div className={'rolecard '+(role===r?'chosen':'')} key={r}><div className="roleicon">{[<ShieldCheck/>,<ChartNoAxesCombined/>,<Users/>,<BriefcaseBusiness/>,<Eye/>,<FileText/>][i]}</div><div><h3>{r}</h3><p>{d}</p></div>{role===r&&<span className="selectedtag">กำลังทดลอง</span>}</div>)}</div><section className="panel perm"><h3>สิทธิ์ตัวอย่างของบทบาท: {role}</h3><p className="muted">เป็นการจำลองหน้าจอ Demo ยังไม่ใช่การควบคุมสิทธิ์ฝั่งเซิร์ฟเวอร์</p><table><thead><tr><th>ฟังก์ชัน</th><th>สิทธิ์</th></tr></thead><tbody>{[['ดู Dashboard',true],['ดูข้อมูลผู้สมัคร',true],['แก้ไขสถานะผู้สมัคร',canEdit],['เพิ่มบันทึกภายใน',canEdit],['จัดการบทบาทและทีมงาน',role==='Super Admin'||role==='HR Manager'],['ตั้งค่าระบบ',role==='Super Admin']].map(([s,v])=><tr key={s}><td>{s}</td><td>{v?<span className="allow"><CheckCircle2 size={15}/> อนุญาต (จำลอง)</span>:<span className="deny">จำกัดสิทธิ์</span>}</td></tr>)}</tbody></table></section></>}
    {page==='Team'&&<><div className="page-intro"><div><span className="section-kicker">PEOPLE DIRECTORY</span><h1>ทีมงานและผู้ใช้งาน</h1><p>ตัวอย่างโครงสร้างผู้ใช้งานสำหรับระบบ HR</p></div></div><div className="rolegrid">{roles.map(([r,d],i)=><div className="rolecard" key={r}><div className="avatar">{['SA','EX','HR','RC','IN','VW'][i]}</div><div><h3>{r}</h3><p>{d}</p></div><span className="selectedtag">ตัวอย่าง</span></div>)}</div></>}
    {page==='Settings'&&<><div className="page-intro"><div><span className="section-kicker">PREFERENCES</span><h1>ตั้งค่าระบบ</h1><p>การตั้งค่าพื้นฐานของพื้นที่ทดลองใช้งาน</p></div></div><section className="panel setting"><h3>สถานะระบบ</h3><div className="settingrow"><div><b>โหมดภายในที่ยังไม่มีระบบ Login</b><p>ข้อมูลในชุดนี้เป็นข้อมูลจริงจากใบสมัคร ต้องไม่เผยแพร่บน URL สาธารณะ</p></div><span className="on">เปิดใช้งาน</span></div><div className="settingrow"><div><b>ข้อมูลผู้สมัครจริงจาก Gmail</b><p>โปรไฟล์มีชื่อจริง เบอร์โทร อีเมล และลิงก์เอกสาร ใช้สำหรับ HR ภายในเท่านั้น</p></div><span className="on">เปิดใช้งาน</span></div><div className="settingrow"><div><b>การบันทึกข้อมูล</b><p>สถานะและบันทึกใน Demo จะอยู่ในหน่วยความจำของหน้าเว็บเท่านั้น</p></div><span className="off">ชั่วคราว</span></div></section><div className="warning"><ShieldCheck/><div><b>ข้อควรทราบก่อนใช้งานจริง</b><p>ชุดข้อมูลนี้มีชื่อจริง เบอร์โทร อีเมล และลิงก์ Resume/Portfolio แต่เว็บไซต์ยังไม่มี Login, Database หรือการตรวจสอบสิทธิ์ฝั่งเซิร์ฟเวอร์ ห้ามนำขึ้น Cloudflare URL สาธารณะหรือเปิดให้บุคคลภายนอกเข้าถึง จนกว่าจะเปิด Cloudflare Access/Authentication และตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์</p></div></div></>}
   </div>
   <footer>© 2026 LEKEN PACKAGING <span>CONFIDENTIAL · INTERNAL HR REVIEW</span></footer>
  </main>
  {selected&&<div className="overlay" onClick={()=>setSelected(null)}><div className="drawer" onClick={e=>e.stopPropagation()}><div className="drawertop"><span>PERSON PROFILE · {selected.id} · RANK #{selected.rank}</span><button onClick={()=>setSelected(null)} aria-label="ปิดโปรไฟล์"><X/></button></div>
   <div className="profile-hero"><div className="avatar big" style={{background:selected.color}}>{selected.initials}</div><div className="profile-identity"><div className="rankline"><span className="rank-pill">อันดับ {selected.rank}</span><span className="rank-label">{selected.rankLabel}</span></div><h2>{selected.name}</h2>{selected.englishName&&<p className="english-name">{selected.englishName}</p>}<p>{selected.role}</p><Status status={selected.status}/></div></div>
   <div className="profile-highlight"><span><Sparkles size={14}/> จุดเด่นหลัก</span><h3>{selected.standout}</h3><p>{selected.summary}</p></div>
   {selected.contact&&<div className="detailsection"><h4><Users size={15}/> ข้อมูลติดต่อจากใบสมัคร</h4><div className="contact-grid">{selected.contact.phone&&<a href={'tel:'+selected.contact.phone.replaceAll(' ','').replaceAll('-','')}><b>โทรศัพท์</b><span>{selected.contact.phone}</span></a>}{selected.contact.email&&<a href={'mailto:'+selected.contact.email}><b>อีเมล</b><span>{selected.contact.email}</span></a>}{selected.contact.line&&<div><b>LINE ID</b><span>{selected.contact.line}</span></div>}</div></div>}
   {(selected.emailSources?.length>0||selected.resources?.length>0||selected.attachments?.length>0)&&<div className="detailsection"><h4><FileText size={15}/> อีเมล เอกสาร และลิงก์ผลงาน</h4>{selected.emailSources?.length>0&&<div className="resource-group"><b>อีเมลต้นฉบับ</b>{selected.emailSources.map((r,i)=><a className="resource-link" href={r.url} target="_blank" rel="noreferrer" key={'email'+i}>{r.label}<ArrowUpRight size={14}/></a>)}</div>}{selected.attachments?.length>0&&<div className="resource-group"><b>ไฟล์แนบในอีเมล (PDF)</b><small>เปิดอีเมลต้นฉบับด้านบน แล้วดาวน์โหลดไฟล์แนบจาก Gmail</small>{selected.attachments.map((r,i)=><a className="attachment-row" key={i} href={selected.emailSources?.[0]?.url||'#'} target="_blank" rel="noreferrer"><FileText size={14}/>{r}<ArrowUpRight size={13}/></a>)}</div>}{selected.resources?.length>0&&<div className="resource-group"><b>ลิงก์ที่ผู้สมัครส่งมา</b>{selected.resources.map((r,i)=><a className="resource-link" href={r.url} target="_blank" rel="noreferrer" key={'resource'+i}>{r.label}<ArrowUpRight size={14}/></a>)}</div>}</div>}
   <div className="detailsection"><h4><Star size={15}/> ทำไมคนนี้ถึงน่าสนใจ</h4><ul className="reason-list">{selected.why.map((w,i)=><li key={i}>{w}</li>)}</ul><div className="fit-box"><b>ความเหมาะสมเบื้องต้นกับ LEKEN</b><p>{selected.fit}</p></div><div className="verify-box"><b>เรื่องที่ควรตรวจเพิ่มในการสัมภาษณ์/ทดสอบ</b><p>{selected.verify}</p></div></div>
   {(selected.workHistory.length>0||selected.projectHistory?.length>0)&&<div className="detailsection"><h4><BriefcaseBusiness size={15}/> ประวัติการทำงานและผลงาน</h4>{selected.experienceSummary&&<div className="experience-total"><span>สรุประยะเวลาตามข้อมูลที่ระบุ</span><b>{selected.experienceSummary}</b></div>}{selected.workHistory.map((w,i)=><div className="work-item" key={i}><div className="work-head"><div><b>{w.company}</b><small>{w.period}{w.type?` · ${w.type}`:''}</small></div>{w.duration&&<span>{w.duration}</span>}</div>{w.tasks?.length>0&&<ul>{w.tasks.map((t,j)=><li key={j}>{t}</li>)}</ul>}</div>)}
    {selected.projectHistory?.length>0&&<><h4 className="subheading"><ClipboardList size={15}/> โปรเจกต์และผลงานที่แยกจากประวัติงาน</h4>{selected.projectHistory.map((p,i)=><div className="project-item" key={i}><b>{p.name}</b><small>{p.period} · {p.type}</small><p>{p.detail}</p></div>)}</>}
   </div>}
   {selected.hrTag&&<div className={'profile-hr-verdict '+(selected.hrTone||'review')}><span>มุมมอง HR เบื้องต้น</span><b>{selected.hrTag}</b><p>{selected.hrReason}</p></div>}
   {selected.location&&<div className="detailsection"><h4><MapPin size={15}/> พื้นที่พักอาศัย</h4><p className="location-label">{selected.location.label}</p><small className="subline">พื้นที่ตามที่ผู้สมัครระบุใน Resume เท่านั้น ยังไม่ใช่เวลาเดินทางถึงสำนักงาน</small>{selected.location.area&&OFFICE_ADDRESS&&<div className="map-actions"><a href={mapsUrl(selected.location.area,'driving')} target="_blank" rel="noreferrer"><Map size={14}/> เปิดเส้นทางรถยนต์ / เวลาเดินทาง</a><a href={mapsUrl(selected.location.area,'transit')} target="_blank" rel="noreferrer"><Route size={14}/> เปิดเส้นทางขนส่งสาธารณะ</a></div>}</div>}
   {selected.skills?.length>0&&<div className="detailsection"><h4><Star size={15}/> ทักษะและเครื่องมือที่ระบุ</h4><div className="skill-cloud">{selected.skills.map(s=><span key={s}>{s}</span>)}</div></div>}
   {selected.education&&<div className="detailsection"><h4><GraduationCap size={15}/> การศึกษา</h4><p>{selected.education}</p>{selected.educationNote&&<small className="subline">{selected.educationNote}</small>}</div>}
   {(selected.group||selected.availability||selected.salary!=null||selected.evidence||selected.portfolio)&&<div className="detailsection"><h4><Target size={15}/> ข้อมูลประกอบการพิจารณา</h4>{selected.group&&<p>กลุ่มความสามารถ: {selected.group}</p>}{selected.availability&&<p>ความพร้อม: {selected.availability}</p>}{selected.salary!=null&&<p>เงินเดือนที่คาดหวัง: ฿{selected.salary.toLocaleString()} / เดือน{selected.salaryNote?` (${selected.salaryNote})`:''}</p>}{selected.evidence&&<p>หลักฐานข้อมูล: {selected.evidence}</p>}{selected.portfolio&&<p>เอกสาร: {selected.portfolio}</p>}</div>}
   <div className="detailsection"><h4>สถานะการสมัคร</h4><select disabled={!canEdit} value={selected.status} onChange={e=>{setStatus(selected.id,e.target.value);setSelected({...selected,status:e.target.value})}}>{['รอตรวจสอบ','นัดสัมภาษณ์','ผ่านการคัดเลือก','ไม่ผ่านการคัดเลือก'].map(s=><option key={s}>{s}</option>)}</select>{!canEdit&&<small className="subline">บทบาทนี้ดูข้อมูลได้ แต่ไม่สามารถแก้ไขสถานะใน Demo</small>}</div>
   <div className="detailsection"><h4>บันทึกภายใน (เฉพาะ Demo)</h4><textarea placeholder="เพิ่มบันทึกสำหรับทีม HR..." value={notes[selected.id]||''} onChange={e=>setNotes(p=>({...p,[selected.id]:e.target.value}))}/><small className="subline">บันทึกนี้ไม่ถูกส่งหรือบันทึกไปยังฐานข้อมูล</small></div>
  </div></div>}
 </div>
}
function Metric({color,icon,label,value,note}){return <div className="metric-card"><div className={'metric-icon '+color}>{icon}</div><div><span>{label}</span><b>{value}</b><small>{note}</small></div></div>}
function ApplicantCard({applicant:a,onClick}){return <button className={'applicant-card ranked-card '+(a.rank<=2?'featured-card':'')} onClick={onClick} aria-label={'เปิดโปรไฟล์ผู้สมัคร '+a.name}><div className="card-top"><div className="avatar" style={{background:a.color}}>{a.initials}</div><div className="card-rank"><b>#{a.rank}</b><small>{a.rankLabel}</small></div><span className="card-arrow"><ArrowUpRight size={16}/></span></div><div className="card-name">{a.name}</div><div className="card-role">{a.role}</div>{a.hrTag&&<div className={'hr-tag '+(a.hrTone||'review')}>{a.hrTag}</div>}<div className="standout"><span><Sparkles size={13}/> จุดเด่นที่ควรเห็นก่อน</span><b>{a.standout}</b></div><div className="card-reason">{a.why[0]}</div>{a.skills?.length>0&&<div className="card-tags">{a.skills.slice(0,3).map(s=><span key={s}>{s}</span>)}{a.skills.length>3&&<span>+{a.skills.length-3}</span>}</div>}{(a.experienceSummary||a.location?.label)&&<div className="card-meta">{a.experienceSummary&&<span><BriefcaseBusiness size={12}/>{a.experienceSummary}</span>}{a.location?.label&&<span><MapPin size={12}/>{a.location.label}</span>}</div>}<div className="card-bottom"><Status status={a.status}/><small>{a.group}</small></div></button>}
function Status({status}){let c=status==='ผ่านการคัดเลือก'?'green':status==='นัดสัมภาษณ์'?'blue':status==='ไม่ผ่านการคัดเลือก'?'red':'amber';return <span className={'status '+c}><i/>{status}</span>}
createRoot(document.getElementById('root')).render(<App/>);
